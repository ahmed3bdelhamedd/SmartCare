import os
import uuid
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# --- إعدادات Odoo ---
ODOO_URL = os.environ.get("ODOO_URL", "https://edu-smartcare.odoo.com").rstrip("/")
ODOO_API_KEY = os.environ.get("ODOO_MCP_KEY", "")  # أو حط الـ API Key هنا مؤقتاً للتجربة
ODOO_DB = os.environ.get("ODOO_DB", "")  # اختياري: لو السيرفر عليه أكتر من قاعدة بيانات

# --- إعدادات بوابة الدفع (Paymob) ---
PAYMOB_API_KEY = os.environ.get("PAYMOB_API_KEY", "")
PAYMOB_INTEGRATION_ID = os.environ.get("PAYMOB_INTEGRATION_ID", "")
PAYMOB_IFRAME_ID = os.environ.get("PAYMOB_IFRAME_ID", "")


def odoo_call(model, method, payload=None):
    """إرسال طلب مباشر لـ Odoo JSON-2 API باستخدام API Key"""
    if not ODOO_API_KEY:
        raise ValueError("ODOO_MCP_KEY is missing in environment variables!")

    url = f"{ODOO_URL}/json/2/{model}/{method}"
    headers = {
        "Authorization": f"Bearer {ODOO_API_KEY}",
        "Content-Type": "application/json",
    }
    if ODOO_DB:
        headers["X-Odoo-Database"] = ODOO_DB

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


# 3. حجز موعد جديد في التقويم (دفع في العيادة أو بعد الدفع)
@app.route("/api/book", methods=["POST"])
def book_appointment():
    try:
        data = request.get_json(force=True)
        title = data.get("title", "Medical Visit")
        doctor = data.get("doctor", "Doctor")
        start = data.get("start")
        stop = data.get("stop")
        payment_status = data.get("payment_status", "Pay at Clinic")
        transaction_id = data.get("transaction_id", "")

        desc = f"Booked via SmartCare Web Portal with {doctor} | Payment: {payment_status}"
        if transaction_id:
            desc += f" (Ref: {transaction_id})"

        event_id = odoo_call(
            "calendar.event",
            "create",
            {
                "vals_list": [
                    {
                        "name": f"{title} - {doctor}",
                        "start": start,
                        "stop": stop,
                        "description": desc,
                    }
                ]
            },
        )
        return jsonify({"status": "success", "id": event_id})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500


# 4. إنشاء عملية دفع أونلاين (Paymob أو Demo)
@app.route("/api/create-payment", methods=["POST"])
def create_payment():
    try:
        data = request.get_json(force=True)
        amount_egp = float(data.get("amount", 300))  # سعر الكشف الافتراضي 300 جنيه
        amount_cents = int(amount_egp * 100)
        patient_name = data.get("patient_name", "SmartCare Patient")
        patient_email = data.get("email", "patient@smartcare.app")
        patient_phone = data.get("phone", "+201000000000")

        # لو مفاتيح Paymob متضافة في Vercel، هيولد رابط Paymob حقيقي
        if PAYMOB_API_KEY and PAYMOB_INTEGRATION_ID and PAYMOB_IFRAME_ID:
            # الخطوة 1: Auth Token
            auth_res = requests.post(
                "https://accept.paymob.com/api/auth/tokens",
                json={"api_key": PAYMOB_API_KEY},
                timeout=15,
            ).json()
            token = auth_res["token"]

            # الخطوة 2: Order Registration
            order_res = requests.post(
                "https://accept.paymob.com/api/ecommerce/orders",
                json={
                    "auth_token": token,
                    "delivery_needed": "false",
                    "amount_cents": amount_cents,
                    "currency": "EGP",
                    "items": [],
                },
                timeout=15,
            ).json()
            order_id = order_res["id"]

            # الخطوة 3: Payment Key
            pay_key_res = requests.post(
                "https://accept.paymob.com/api/acceptance/payment_keys",
                json={
                    "auth_token": token,
                    "amount_cents": amount_cents,
                    "expiration": 3600,
                    "order_id": order_id,
                    "billing_data": {
                        "first_name": patient_name,
                        "last_name": "Patient",
                        "email": patient_email,
                        "phone_number": patient_phone,
                        "apartment": "NA",
                        "floor": "NA",
                        "street": "Cairo",
                        "building": "NA",
                        "city": "Cairo",
                        "country": "EG",
                    },
                    "currency": "EGP",
                    "integration_id": int(PAYMOB_INTEGRATION_ID),
                },
                timeout=15,
            ).json()
            payment_token = pay_key_res["token"]
            payment_url = f"https://accept.paymob.com/api/acceptance/iframes/{PAYMOB_IFRAME_ID}?payment_token={payment_token}"

            return jsonify({
                "status": "success",
                "mode": "paymob",
                "payment_url": payment_url,
                "order_id": order_id,
            })

        # وضع التجربة (Demo Mode) لو لسه مفيش مفاتيح Paymob
        demo_tx_id = f"SC-{uuid.uuid4().hex[:8].upper()}"
        return jsonify({
            "status": "success",
            "mode": "demo",
            "transaction_id": demo_tx_id,
            "amount": amount_egp,
            "message": "Demo payment authorized successfully",
        })

    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500


# 5. تسجيل مريض أو طبيب جديد في جهات الاتصال (res.partner)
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
