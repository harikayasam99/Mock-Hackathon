import pytest
from app import app

@pytest.fixture
def client():
    app.config["TESTING"] = True
    with app.test_client() as client:
        yield client

# ✅ Test 1: High Risk Detection
def test_high_risk(client):
    response = client.post("/analyze", json={
        "message": "earthquake blast"
    })
    data = response.get_json()
    assert data["risk_level"] == "High Risk"

# ✅ Test 2: Medium Risk Detection
def test_medium_risk(client):
    response = client.post("/analyze", json={
        "message": "heavy rain warning"
    })
    data = response.get_json()
    assert data["risk_level"] == "Medium Risk"

# ✅ Test 3: Low Risk Detection
def test_low_risk(client):
    response = client.post("/analyze", json={
        "message": "normal sunny day"
    })
    data = response.get_json()
    assert data["risk_level"] == "Low Risk"