from flask import Flask, request, jsonify, render_template, redirect, url_for
from flask_login import LoginManager, UserMixin, login_user, login_required, logout_user
from datetime import datetime
import json
import os
import uuid
import logging

logging.basicConfig(level=logging.DEBUG)

app = Flask(__name__)
app.secret_key = "supersecretkey"

# ---------------- LOGIN MANAGER ----------------
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = "login"
login_manager.login_message = None


class User(UserMixin):
    def __init__(self, id):
        self.id = id



@login_manager.user_loader
def load_user(user_id):
    return User(user_id)


# ---------------- REQUEST LOGGING ----------------
@app.before_request
def log_request_info():
    logging.debug(f"Request Method: {request.method}")
    logging.debug(f"Request URL: {request.url}")
    logging.debug(f"Request Body: {request.get_data()}")


# ---------------- DATA FILE ----------------
DATA_FILE = "data/alerts.json"
USERS_FILE = "data/users.json"

# ---------------- HELPER FUNCTIONS ----------------
def load_alerts():
    if not os.path.exists(DATA_FILE):
        return []
    with open(DATA_FILE, "r") as f:
        return json.load(f)


def save_alerts(alerts):
    with open(DATA_FILE, "w") as f:
        json.dump(alerts, f, indent=4)
def load_users():
    if not os.path.exists(USERS_FILE):
        return []
    with open(USERS_FILE, "r") as f:
        return json.load(f)

def save_users(users):
    with open(USERS_FILE, "w") as f:
        json.dump(users, f, indent=4)
        


def analyze_risk(message):
    message = message.lower()
    if any(word in message for word in ["earthquake", "fire", "blast"]):
        return "High Risk"
    elif any(word in message for word in ["storm", "heavy rain"]):
        return "Medium Risk"
    else:
        return "Low Risk"


# ---------------- LOGIN ROUTE ----------------
@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form.get("username")
        password = request.form.get("password")

        if not username or not password:
            return render_template("login.html", error="All fields are required")

        users = load_users()

        for user in users:
            if user.get("username") == username and user.get("password") == password:
                login_user(User(username))
                return redirect(url_for("home"))

        return render_template("login.html", error="Invalid Credentials")

    return render_template("login.html")
@app.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        username = request.form.get("username")
        password = request.form.get("password")

        if not username or not password:
            return render_template("register.html", error="All fields required")

        users = load_users()

        # Check if user already exists
        for user in users:
            if user["username"] == username:
                return render_template("register.html", error="User already exists")

        # Save new user
        users.append({
            "username": username,
            "password": password
        })

        save_users(users)

        # Auto login
        login_user(User(username))
        return redirect(url_for("home"))

    return render_template("register.html")
# ---------------- HOME (PROTECTED) ----------------
@app.route("/")
@login_required
def home():
    return render_template("index.html")


# ---------------- CREATE ALERT ----------------
@app.route("/create-alert", methods=["POST"])
@login_required
def create_alert():
    data = request.json

    if not data or "message" not in data or not data["message"].strip():
        return jsonify({"error": "Message field is required"}), 400

    alerts = load_alerts()

    alert = {
        "id": str(uuid.uuid4()),
        "message": data["message"],
        "location": data.get("location", "").strip() or "Unknown",
        "risk_level": analyze_risk(data["message"]),
        "status": "Active",
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }

    alerts.append(alert)
    save_alerts(alerts)

    return jsonify(alert), 201


# ---------------- GET ALL ALERTS ----------------
@app.route("/alerts", methods=["GET"])
@login_required
def get_alerts():
    return jsonify(load_alerts())


# ---------------- GET SINGLE ALERT ----------------
@app.route("/alerts/<alert_id>", methods=["GET"])
@login_required
def get_alert(alert_id):
    alerts = load_alerts()
    for alert in alerts:
        if alert["id"] == alert_id:
            return jsonify(alert)
    return jsonify({"error": "Alert not found"}), 404


# ---------------- DELETE ALERT ----------------
@app.route("/alerts/<alert_id>", methods=["DELETE"])
@login_required
def delete_alert(alert_id):
    alerts = load_alerts()
    updated_alerts = [a for a in alerts if a["id"] != alert_id]

    if len(updated_alerts) == len(alerts):
        return jsonify({"error": "Alert not found"}), 404

    save_alerts(updated_alerts)
    return jsonify({"message": "Alert deleted successfully"}), 200


# ---------------- UPDATE STATUS ----------------
@app.route("/alerts/<alert_id>/status", methods=["PUT"])
@login_required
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


# ---------------- LOGOUT ----------------
@app.route("/logout")
@login_required
def logout():
    logout_user()
    return redirect(url_for("login"))


# ---------------- RUN ----------------
if __name__ == "__main__":
    app.run(debug=True)