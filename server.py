import os
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

ODOO_URL = "https://edu-smartcare.odoo.com"
MCP_KEY = os.environ.get("ODOO_MCP_KEY")

HEADERS = {
    "Authorization": f"bearer {MCP_KEY}",
    "Content-Type": "application/json",
}

def call_odoo(model, method, payload=None):
    endpoint = f"{ODOO_URL}/json/2/{model}/{method}"
    res = requests.post(endpoint, headers=HEADERS, json=payload or {}, timeout=15)
    res.raise_for_status()
    return res.json()

@app.route("/", methods=["GET"])
def health():
    return jsonify({"status": "ok", "message": "SmartCare Odoo API Proxy is running"})

@app.route("/api/doctors", methods=["GET"])
def get_doctors():
    try:
        data = call_odoo("res.partner", "search_read", {
            "domain": [],
            "fields": ["id", "name", "email", "phone", "function"],
            "limit": 20
        })
        return jsonify({"status": "success", "data": data})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route("/api/appointments", methods=["GET"])
def get_appointments():
    try:
        data = call_odoo("calendar.event", "search_read", {
            "domain": [],
            "fields": ["id", "name", "start", "stop", "description"],
            "limit": 30
        })
        return jsonify({"status": "success", "data": data})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route("/api/book", methods=["POST"])
def book_appointment():
    try:
        body = request.json
        new_id = call_odoo("calendar.event", "create", {
            "vals_list": [{
                "name": f"{body.get('title')} - {body.get('doctor')}",
                "start": body.get("start"),
                "stop": body.get("stop"),
                "description": f"Doctor: {body.get('doctor')}"
            }]
        })
        return jsonify({"status": "success", "id": new_id})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route("/api/register", methods=["POST"])
def register_user():
    try:
        body = request.json
        new_id = call_odoo("res.partner", "create", {
            "vals_list": [{
                "name": body.get("name"),
                "email": body.get("email"),
                "phone": body.get("phone"),
                "function": body.get("role", "Patient")
            }]
        })
        return jsonify({"status": "success", "id": new_id})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)))
