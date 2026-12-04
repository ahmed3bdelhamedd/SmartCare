import os
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

ODOO_URL = os.environ.get("ODOO_URL", "https://edu-smartcare.odoo.com").rstrip("/")
ODOO_API_KEY = os.environ.get("ODOO_MCP_KEY", "")


def odoo_call(model, method, payload=None):
    """إرسال طلب مباشر لـ Odoo JSON-2 API باستخدام API Key"""
    url = f"{ODOO_URL}/json/2/{model}/{method}"
    headers = {
        "Authorization": f"Bearer {ODOO_API_KEY}",
        "Content-Type": "application/json",
    }
    res = requests.post(url, headers=headers, json=payload or {}, timeout=15)
    res.raise_for_status()
    return res.json()


# 1. جلب الأطباء من موديول الموظفين (hr.employee)
@app.route("/api/doctors", methods=["GET"])
def get_doctors():
    try:
        employees = odoo_call(
            "hr.employee",
            "search_read",
            {
                "domain": [],
                "fields": ["id", "name", "job_title", "work_phone", "work_email"],
                "limit": 50,
            },
        )
        doctors = [
            {
                "id": emp.get("id"),
                "name": emp.get("name"),
                "function": emp.get("job_title") or "Doctor",
                "phone": emp.get("work_phone") or "",
                "email": emp.get("work_email") or "",
            }
            for emp in employees
        ]
        return jsonify({"status": "success", "data": doctors})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500


# 2. جلب المواعيد الحقيقية من التقويم (calendar.event)
@app.route("/api/appointments", methods=["GET"])
def get_appointments():
    try:
        events = odoo_call(
            "calendar.event",
            "search_read",
            {
                "domain": [],
                "fields": ["id", "name", "start", "stop", "description"],
                "order": "start desc",
                "limit": 30,
            },
        )
        return jsonify({"status": "success", "data": events})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500


# 3. حجز موعد جديد في التقويم (calendar.event)
@app.route("/api/book", methods=["POST"])
def book_appointment():
    try:
        data = request.get_json(force=True)
        title = data.get("title", "Medical Visit")
        doctor = data.get("doctor", "Doctor")
        start = data.get("start")
        stop = data.get("stop")

        event_id = odoo_call(
            "calendar.event",
            "create",
            {
                "vals_list": [
                    {
                        "name": f"{title} - {doctor}",
                        "start": start,
                        "stop": stop,
                        "description": f"Booked via SmartCare Web Portal with {doctor}",
                    }
                ]
            },
        )
        return jsonify({"status": "success", "id": event_id})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500


# 4. تسجيل مريض أو طبيب جديد في جهات الاتصال (res.partner)
@app.route("/api/register", methods=["POST"])
def register_user():
    try:
        data = request.get_json(force=True)
        name = data.get("name", "New User")
        email = data.get("email", "")
        phone = data.get("phone", "")
        role = data.get("role", "patient")

        partner_id = odoo_call(
            "res.partner",
            "create",
            {
                "vals_list": [
                    {
                        "name": name,
                        "email": email,
                        "phone": phone,
                        "function": "Doctor (SmartCare)" if role == "doctor" else "Patient (SmartCare)",
                    }
                ]
            },
        )
        return jsonify({"status": "success", "id": partner_id})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
