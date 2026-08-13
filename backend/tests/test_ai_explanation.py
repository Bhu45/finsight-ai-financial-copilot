import pytest
import os
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_ai_explanation_fallback_missing_key(monkeypatch):
    # Ensure no API key is set for this test
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    
    payload = {
        "health_score": 85,
        "risk_score": 15,
        "risk_category": "Low Risk",
        "factors": [
            {"name": "Emergency Fund", "value": "6.0 months", "score": 100, "status": "Strong", "impact": "positive", "explanation": "Good"}
        ]
    }
    
    res = client.post("/api/v1/decision/explanation", json=payload)
    assert res.status_code == 200
    data = res.json()
    
    assert "deterministic fallback" in data["disclaimer"]
    assert "Emergency Fund" in data["strengths"]
    assert "No major risks identified." in data["risks"]
    
def test_ai_explanation_fallback_high_risk(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    payload = {
        "health_score": 35,
        "risk_score": 65,
        "risk_category": "High Risk",
        "factors": [
            {"name": "Debt Burden", "impact": "negative", "explanation": "High debt", "value": "50%", "score": 25, "status": "High"}
        ]
    }
    res = client.post("/api/v1/decision/explanation", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "Debt Burden" in data["risks"]
    assert "significant risks" in data["summary"]
