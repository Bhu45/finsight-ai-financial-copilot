import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.api.endpoints.assessment import calculate_emi

client = TestClient(app)

def test_calculate_emi_standard():
    # 100,000 principal, 10% annual rate, 12 months
    emi = calculate_emi(100000, 10.0, 12)
    assert round(emi, 2) == 8791.59

def test_calculate_emi_zero_interest():
    # 100,000 principal, 0% annual rate, 10 months
    emi = calculate_emi(100000, 0.0, 10)
    assert emi == 10000.0

def test_assessment_endpoint_healthy_profile():
    payload = {
        "monthly_income": 80000,
        "other_income": 5000,
        "income_source": "Salaried",
        "income_stability": "Very stable",
        "housing_expense": 20000,
        "utilities_expense": 3000,
        "food_expense": 10000,
        "transportation_expense": 5000,
        "insurance_expense": 2000,
        "education_expense": 0,
        "other_expense": 5000,
        "existing_loan_balance": 0,
        "existing_emi": 0,
        "active_loans": 0,
        "repayment_history": "Always on time",
        "savings": 100000,
        "emergency_fund": 150000,
        "monthly_savings": 10000,
        "loan_requested": True,
        "loan_amount": 50000,
        "annual_interest_rate": 12.0,
        "loan_tenure_months": 12
    }
    
    response = client.post("/api/v1/assessment/", json=payload)
    assert response.status_code == 200
    data = response.json()
    
    # Assert database fields
    assert data["id"] is not None
    assert data["monthly_income"] == 80000
    
    # Assert calculations
    assert data["total_income"] == 85000
    assert data["total_expenses"] == 45000
    assert data["disposable_income"] == 40000
    # Essential expenses = 40000, Emergency fund = 150000 -> 3.75 coverage
    assert data["emergency_fund_coverage"] == 3.75
    
    # Assert Loan EMI calculations
    # 50,000 at 12% for 12 months
    assert round(data["estimated_emi"], 2) == 4442.44
    assert round(data["total_repayment"], 2) == 53309.27
    assert round(data["total_interest"], 2) == 3309.27

def test_assessment_missing_required():
    payload = {
        # missing monthly_income
        "income_source": "Salaried",
        "income_stability": "Very stable",
        "repayment_history": "Always on time",
    }
    response = client.post("/api/v1/assessment/", json=payload)
    assert response.status_code == 422 # Unprocessable Entity
