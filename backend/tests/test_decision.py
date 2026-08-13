import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.services.decision_engine import score_debt_burden, score_emergency_fund, calculate_risk_score

client = TestClient(app)

def test_score_debt_burden():
    assert score_debt_burden(0.15) == 100
    assert score_debt_burden(0.25) == 80
    assert score_debt_burden(0.40) == 55
    assert score_debt_burden(0.50) == 25
    assert score_debt_burden(0.65) == 0

def test_score_emergency_fund():
    assert score_emergency_fund(7.0) == 100
    assert score_emergency_fund(4.0) == 80
    assert score_emergency_fund(2.0) == 50
    assert score_emergency_fund(0.5) == 20

def test_calculate_risk_score():
    assert calculate_risk_score(100) == 0
    assert calculate_risk_score(40) == 60

def test_decision_endpoint_healthy_profile():
    payload = {
        "monthly_income": 120000,
        "other_income": 10000,
        "income_source": "Salaried",
        "income_stability": "Very stable",
        "housing_expense": 25000,
        "utilities_expense": 4000,
        "food_expense": 15000,
        "transportation_expense": 5000,
        "insurance_expense": 2000,
        "education_expense": 0,
        "other_expense": 5000,
        "existing_loan_balance": 0,
        "existing_emi": 0,
        "active_loans": 0,
        "repayment_history": "Always on time",
        "savings": 500000,
        "emergency_fund": 200000,
        "monthly_savings": 30000,
        "loan_requested": True,
        "loan_amount": 500000,
        "annual_interest_rate": 10.5,
        "loan_tenure_months": 24
    }
    
    res = client.post("/api/v1/decision/analyze", json=payload)
    assert res.status_code == 200
    data = res.json()
    
    assert data["health_score"] >= 80
    assert data["risk_category"] == "Low Risk"
    assert data["overall_recommendation"]["status"] == "HEALTHY"

def test_decision_endpoint_moderate_profile():
    payload = {
        "monthly_income": 60000,
        "other_income": 0,
        "income_source": "Salaried",
        "income_stability": "Mostly stable",
        "housing_expense": 18000,
        "utilities_expense": 3000,
        "food_expense": 10000,
        "transportation_expense": 4000,
        "insurance_expense": 1000,
        "education_expense": 0,
        "other_expense": 4000,
        "existing_loan_balance": 200000,
        "existing_emi": 8000,
        "active_loans": 1,
        "repayment_history": "Mostly on time",
        "savings": 40000,
        "emergency_fund": 50000,
        "monthly_savings": 5000,
        "loan_requested": True,
        "loan_amount": 150000,
        "annual_interest_rate": 14.0,
        "loan_tenure_months": 12
    }
    res = client.post("/api/v1/decision/analyze", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert 60 <= data["health_score"] <= 79

def test_decision_endpoint_high_risk_profile():
    payload = {
        "monthly_income": 35000,
        "other_income": 5000,
        "income_source": "Freelance",
        "income_stability": "Highly variable",
        "housing_expense": 12000,
        "utilities_expense": 2000,
        "food_expense": 8000,
        "transportation_expense": 3000,
        "insurance_expense": 0,
        "education_expense": 0,
        "other_expense": 3000,
        "existing_loan_balance": 300000,
        "existing_emi": 20000, # Very high DTI
        "active_loans": 3,
        "repayment_history": "Frequent late payments",
        "savings": 5000,
        "emergency_fund": 0,
        "monthly_savings": 0,
        "loan_requested": True,
        "loan_amount": 100000,
        "annual_interest_rate": 24.0,
        "loan_tenure_months": 12
    }
    
    res = client.post("/api/v1/decision/analyze", json=payload)
    assert res.status_code == 200
    data = res.json()
    
    assert data["health_score"] < 60
    assert data["overall_recommendation"]["status"] == "HIGH CAUTION"
    assert data["loan_affordability"]["status"] == "not_recommended"
    assert data["risk_score"] == 100 - data["health_score"]

def test_edge_cases():
    base_payload = {
        "monthly_income": 0,
        "other_income": 0,
        "income_source": "Salaried",
        "income_stability": "Very stable",
        "housing_expense": 0,
        "utilities_expense": 0,
        "food_expense": 0,
        "transportation_expense": 0,
        "insurance_expense": 0,
        "education_expense": 0,
        "other_expense": 0,
        "existing_loan_balance": 0,
        "existing_emi": 0,
        "active_loans": 0,
        "repayment_history": "No credit history",
        "savings": 0,
        "emergency_fund": 0,
        "monthly_savings": 0,
        "loan_requested": False,
        "loan_amount": 0,
        "annual_interest_rate": 0,
        "loan_tenure_months": 0
    }
    
    # 1. Zero income, zero expenses
    res = client.post("/api/v1/decision/analyze", json=base_payload)
    assert res.status_code == 200
    data = res.json()
    assert data["dti"]["value"] == 0.0
    assert data["savings_rate"]["value"] == 0.0
    assert data["disposable_income"]["value"] == 0.0
    assert data["loan_affordability"]["status"] == "not_applicable"
    
    # 2. Extreme DTI / Negative disposable income
    p2 = dict(base_payload)
    p2["monthly_income"] = 10000
    p2["existing_emi"] = 15000
    res = client.post("/api/v1/decision/analyze", json=p2)
    assert res.status_code == 200
    data = res.json()
    assert data["dti"]["value"] == 1.5
    assert data["disposable_income"]["value"] == -5000
    
    # 3. 0% interest loan
    p3 = dict(base_payload)
    p3["monthly_income"] = 50000
    p3["loan_requested"] = True
    p3["loan_amount"] = 10000
    p3["annual_interest_rate"] = 0
    p3["loan_tenure_months"] = 10
    res = client.post("/api/v1/decision/analyze", json=p3)
    assert res.status_code == 200
    data = res.json()
    assert data["loan_affordability"]["proposed_emi"] == 1000
    
    # 4. Zero emergency fund but has expenses
    p4 = dict(base_payload)
    p4["monthly_income"] = 50000
    p4["housing_expense"] = 10000
    p4["emergency_fund"] = 0
    res = client.post("/api/v1/decision/analyze", json=p4)
    assert res.status_code == 200
    data = res.json()
    assert data["emergency_fund"]["coverage_months"] == 0.0
    
    # 5. Loan causing negative post-loan disposable income
    p5 = dict(base_payload)
    p5["monthly_income"] = 50000
    p5["housing_expense"] = 40000
    p5["loan_requested"] = True
    p5["loan_amount"] = 500000
    p5["annual_interest_rate"] = 12
    p5["loan_tenure_months"] = 12
    res = client.post("/api/v1/decision/analyze", json=p5)
    assert res.status_code == 200
    data = res.json()
    assert data["loan_affordability"]["post_loan_disposable_income"] < 0
    assert data["loan_affordability"]["status"] == "not_recommended"
