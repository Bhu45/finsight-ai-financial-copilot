import requests
import sqlite3

# Test the API Endpoint
payload = {
    "monthly_income": 95000,
    "other_income": 0,
    "income_source": "Salaried",
    "income_stability": "Very stable",
    "housing_expense": 25000,
    "utilities_expense": 4000,
    "food_expense": 12000,
    "transportation_expense": 3000,
    "insurance_expense": 1500,
    "education_expense": 0,
    "other_expense": 5000,
    "existing_loan_balance": 150000,
    "existing_emi": 5000,
    "active_loans": 1,
    "repayment_history": "Always on time",
    "savings": 200000,
    "emergency_fund": 300000,
    "monthly_savings": 15000,
    "loan_requested": True,
    "loan_amount": 300000,
    "annual_interest_rate": 11.5,
    "loan_tenure_months": 36
}

response = requests.post("http://localhost:8000/api/v1/assessment/", json=payload)
print("API Status:", response.status_code)
data = response.json()
print("API Response ID:", data.get("id"))
print("Calculated Disposable:", data.get("disposable_income"))
print("Calculated Coverage:", data.get("emergency_fund_coverage"))

# Test the Database
conn = sqlite3.connect('backend/finsight.db')
cursor = conn.cursor()
cursor.execute("SELECT count(*) FROM assessments")
count = cursor.fetchone()[0]
print(f"Total rows in DB: {count}")
conn.close()
