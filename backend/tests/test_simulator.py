import pytest
from app.services.decision_engine import analyze_financial_profile
from app.schemas.assessment import AssessmentCreate

def test_simulator_consistency_normal():
    # Simulator scenario: Total Income 100k, Expenses 40k, Existing EMI 10k
    # Proposed Loan: 100k at 12% for 12 months.
    
    # Expected EMI calculation: 
    # P = 100,000, R = 12/12/100 = 0.01, N = 12
    # EMI = 100000 * 0.01 * (1.01^12) / (1.01^12 - 1) = 8884.878...
    # Combined EMI = 10000 + 8884.878 = 18884.878
    # EMI Burden = 18884.878 / 100000 = 0.1888 (18.88%)
    # Post loan disposable = 100000 - 40000 - 18884.878 = 31115.12
    # Affordability: < 25% -> comfortably_affordable
    
    req = AssessmentCreate(
        monthly_income=100000,
        other_income=0,
        income_source="Salaried",
        income_stability="Very stable",
        housing_expense=20000,
        utilities_expense=5000,
        food_expense=10000,
        transportation_expense=5000,
        insurance_expense=0,
        education_expense=0,
        other_expense=0,
        existing_loan_balance=100000,
        existing_emi=10000,
        active_loans=1,
        repayment_history="Always on time",
        savings=100000,
        emergency_fund=120000,
        monthly_savings=10000,
        loan_requested=True,
        loan_amount=100000,
        annual_interest_rate=12.0,
        loan_tenure_months=12
    )
    
    res = analyze_financial_profile(req.model_dump())
    
    # Verify consistency with frontend math
    assert abs(res['loan_affordability']['proposed_emi'] - 8884.88) < 1.0
    assert abs(res['loan_affordability']['post_loan_emi_burden'] - 0.1888) < 0.01
    assert res['loan_affordability']['post_loan_disposable_income'] > 30000
    assert res['loan_affordability']['status'] == "comfortably_affordable"

def test_simulator_consistency_zero_interest():
    req = AssessmentCreate(
        monthly_income=100000,
        other_income=0,
        income_source="Salaried",
        income_stability="Very stable",
        housing_expense=20000,
        utilities_expense=5000,
        food_expense=10000,
        transportation_expense=5000,
        insurance_expense=0,
        education_expense=0,
        other_expense=0,
        existing_loan_balance=0,
        existing_emi=0,
        active_loans=0,
        repayment_history="Always on time",
        savings=100000,
        emergency_fund=120000,
        monthly_savings=10000,
        loan_requested=True,
        loan_amount=120000,
        annual_interest_rate=0,
        loan_tenure_months=12
    )
    
    res = analyze_financial_profile(req.model_dump())
    assert res['loan_affordability']['proposed_emi'] == 10000
    assert res['loan_affordability']['status'] == "comfortably_affordable"

def test_simulator_consistency_high_risk():
    req = AssessmentCreate(
        monthly_income=50000,
        other_income=0,
        income_source="Salaried",
        income_stability="Very stable",
        housing_expense=20000,
        utilities_expense=5000,
        food_expense=10000,
        transportation_expense=5000,
        insurance_expense=0,
        education_expense=0,
        other_expense=0,
        existing_loan_balance=500000,
        existing_emi=20000,
        active_loans=1,
        repayment_history="Always on time",
        savings=10000,
        emergency_fund=10000,
        monthly_savings=0,
        loan_requested=True,
        loan_amount=500000,
        annual_interest_rate=12.0,
        loan_tenure_months=60
    )
    
    res = analyze_financial_profile(req.model_dump())
    # Proposed EMI for 500k @ 12% over 60m is ~11122
    # Combined EMI = 20000 + 11122 = 31122
    # Burden = 31122 / 50000 = 62%
    # Expect 'not_recommended' because burden > 45%
    
    assert res['loan_affordability']['status'] == "not_recommended"
    assert res['loan_affordability']['post_loan_emi_burden'] > 0.45

def test_simulator_consistency_negative_disposable():
    req = AssessmentCreate(
        monthly_income=50000,
        other_income=0,
        income_source="Salaried",
        income_stability="Very stable",
        housing_expense=40000,  # leaves 10k
        utilities_expense=0,
        food_expense=0,
        transportation_expense=0,
        insurance_expense=0,
        education_expense=0,
        other_expense=0,
        existing_loan_balance=0,
        existing_emi=0,
        active_loans=0,
        repayment_history="Always on time",
        savings=10000,
        emergency_fund=10000,
        monthly_savings=0,
        loan_requested=True,
        loan_amount=1000000,
        annual_interest_rate=12.0,
        loan_tenure_months=60
    )
    
    res = analyze_financial_profile(req.model_dump())
    # EMI = ~22244. Disposable income before loan = 10000. 
    # Post loan disposable = 10000 - 22244 = -12244 (Negative)
    assert res['loan_affordability']['post_loan_disposable_income'] < 0
    assert res['loan_affordability']['status'] == "not_recommended"
