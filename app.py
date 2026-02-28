from flask import Flask, request, jsonify
from flask import Flask, request, jsonify, render_template
from datetime import datetime
import json
import os
import uuid
import logging
logging.basicConfig(level=logging.DEBUG)

app = Flask(__name__)

# 🔥 Detailed Request Logging
@app.before_request
def log_request_info():
    logging.debug(f"Request Method: {request.method}")
    logging.debug(f"Request URL: {request.url}")
    logging.debug(f"Request Body: {request.get_data()}")

DATA_FILE = "data/alerts.json"

# ---------- Helper Functions ----------

def load_alerts():
    if not os.path.exists(DATA_FILE):
        return []
    with open(DATA_FILE, "r") as f:
        return json.load(f)

def save_alerts(alerts):
    with open(DATA_FILE, "w") as f:
        json.dump(alerts, f, indent=4)

def analyze_risk(message):
    message = message.lower()
    if any(word in message for word in ["earthquake", "fire", "blast"]):
        return "High Risk"
    elif any(word in message for word in ["storm", "heavy rain"]):
        return "Medium Risk"
    else:
        return "Low Risk"

# ---------- API ENDPOINTS ----------

# 1️⃣ Home Route
@app.route("/")
def home():
    return render_template("index.html")

# 2️⃣ Analyze Risk
@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.json
    risk = analyze_risk(data["message"])
    return jsonify({"risk_level": risk})

# 3️⃣ Create Alert


@app.route("/create-alert", methods=["POST"])
def create_alert():
    data = request.json

    # ✅ Validation
    if not data or "message" not in data or not data["message"].strip():
        return jsonify({
            "error": "Message field is required"
        }), 400

    alerts = load_alerts()

    alert = {
        "id": str(uuid.uuid4()),
        "message": data["message"],
        "risk_level": analyze_risk(data["message"]),
        "status": "Active",
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }

    alerts.append(alert)
    save_alerts(alerts)

    return jsonify(alert), 201

# 4️⃣ Get All Alerts
@app.route("/alerts", methods=["GET"])
def get_alerts():
    return jsonify(load_alerts())

# 5️⃣ Get Single Alert
@app.route("/alerts/<alert_id>", methods=["GET"])
def get_alert(alert_id):
    alerts = load_alerts()
    for alert in alerts:
        if alert["id"] == alert_id:
            return jsonify(alert)
    return jsonify({"error": "Alert not found"}), 404

# 6️⃣ Delete Alert
@app.route("/alerts/<alert_id>", methods=["DELETE"])
def delete_alert(alert_id):
    alerts = load_alerts()
    updated_alerts = [a for a in alerts if a["id"] != alert_id]

    if len(updated_alerts) == len(alerts):
        return jsonify({"error": "Alert not found"}), 404

    save_alerts(updated_alerts)
    return jsonify({"message": "Alert deleted successfully"}), 200
@app.route("/alerts/<alert_id>/status", methods=["PUT"])
def update_status(alert_id):
    data = request.json

    if not data or "status" not in data:
        return jsonify({"error": "Status field is required"}), 400

    alerts = load_alerts()
    updated = False

    for alert in alerts:
        if alert["id"] == alert_id:
            alert["status"] = data["status"]
            updated = True
            break

    if not updated:
        return jsonify({"error": "Alert not found"}), 404

    save_alerts(alerts)
    return jsonify({"message": "Status updated successfully"}), 200
if __name__ == "__main__":
    app.run(debug=True)