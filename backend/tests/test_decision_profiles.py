import json
import sys
from backend.app.services.decision_engine import analyze_financial_profile

HEALTHY = {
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
    "loan_tenure_months": 24,
}

MODERATE = {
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
    "loan_tenure_months": 12,
}

HIGH_RISK = {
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
    "existing_emi": 15000,
    "active_loans": 3,
    "repayment_history": "Occasional late payments",
    "savings": 5000,
    "emergency_fund": 0,
    "monthly_savings": 0,
    "loan_requested": True,
    "loan_amount": 100000,
    "annual_interest_rate": 24.0,
    "loan_tenure_months": 12,
}

print("HEALTHY:")
res = analyze_financial_profile(HEALTHY)
print(f"Health: {res['health_score']}, Risk: {res['risk_score']} ({res['risk_category']})")
print("MODERATE:")
res = analyze_financial_profile(MODERATE)
print(f"Health: {res['health_score']}, Risk: {res['risk_score']} ({res['risk_category']})")
print("HIGH RISK:")
res = analyze_financial_profile(HIGH_RISK)
print(f"Health: {res['health_score']}, Risk: {res['risk_score']} ({res['risk_category']})")

