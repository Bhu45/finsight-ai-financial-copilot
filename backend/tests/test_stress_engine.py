import pytest
from app.services.stress_engine import analyze_stress_scenario

@pytest.fixture
def base_profile():
    return {
        'monthly_income': 100000,
        'other_income': 0,
        'income_source': 'Salaried',
        'income_stability': 'Very stable',
        'housing_expense': 20000,
        'utilities_expense': 5000,
        'food_expense': 10000,
        'transportation_expense': 5000,
        'insurance_expense': 2000,
        'education_expense': 0,
        'other_expense': 8000,
        'existing_loan_balance': 0,
        'existing_emi': 0,
        'active_loans': 0,
        'repayment_history': 'Always on time',
        'savings': 200000,
        'emergency_fund': 100000,
        'monthly_savings': 20000,
        'loan_requested': False
    }

def test_income_drop_20_percent(base_profile):
    result = analyze_stress_scenario(base_profile, "income_drop", {"income_drop_percent": 20})
    
    assert result["scenario"] == "income_drop"
    assert result["stressed"]["disposable_income"] < result["baseline"]["disposable_income"]
    assert 0 <= result["resilience_score"] <= 100
    assert result["resilience_label"] in ["RESILIENT", "VULNERABLE", "HIGHLY VULNERABLE"]

def test_expense_spike_below_savings(base_profile):
    result = analyze_stress_scenario(base_profile, "expense_spike", {"expense_amount": 50000})
    assert result["survival_months"] > 0
    assert 0 <= result["resilience_score"] <= 100

def test_expense_spike_equal_savings(base_profile):
    result = analyze_stress_scenario(base_profile, "expense_spike", {"expense_amount": 200000})
    assert result["survival_months"] == 0
    assert result["resilience_score"] <= 85  # penalty applied

def test_expense_spike_above_savings(base_profile):
    result = analyze_stress_scenario(base_profile, "expense_spike", {"expense_amount": 250000})
    assert result["survival_months"] == 0
    assert result["resilience_score"] <= 85

def test_new_loan_safe(base_profile):
    result = analyze_stress_scenario(base_profile, "new_loan", {"loan_amount": 100000, "interest_rate": 10, "tenure_months": 24})
    assert result["stressed"]["debt_burden"] > result["baseline"]["debt_burden"]
    assert result["resilience_score"] > 50

def test_new_loan_risky(base_profile):
    result = analyze_stress_scenario(base_profile, "new_loan", {"loan_amount": 1500000, "interest_rate": 12, "tenure_months": 36})
    assert result["stressed"]["debt_burden"] > 40
    assert result["resilience_score"] < 100

def test_new_loan_not_recommended(base_profile):
    result = analyze_stress_scenario(base_profile, "new_loan", {"loan_amount": 3000000, "interest_rate": 15, "tenure_months": 24})
    assert result["stressed"]["disposable_income"] < 0
    assert result["resilience_score"] < 50

def test_job_loss_1_month(base_profile):
    result = analyze_stress_scenario(base_profile, "job_loss", {"months": 1})
    assert result["survival_months"] > 1
    assert 0 <= result["resilience_score"] <= 100

def test_job_loss_3_months(base_profile):
    result = analyze_stress_scenario(base_profile, "job_loss", {"months": 3})
    assert result["survival_months"] > 0
    assert 0 <= result["resilience_score"] <= 100

def test_job_loss_6_months(base_profile):
    result = analyze_stress_scenario(base_profile, "job_loss", {"months": 6})
    assert result["survival_months"] > 0
    # Survival is ~ 200k / (20+5+10+5+2k) = 200k / 42k = 4.7 months. So 6 months will exhaust buffer.
    assert result["resilience_score"] <= 85

def test_job_loss_zero_savings(base_profile):
    profile = base_profile.copy()
    profile["savings"] = 0
    profile["emergency_fund"] = 0
    result = analyze_stress_scenario(profile, "job_loss", {"months": 3})
    assert result["survival_months"] == 0
    assert result["resilience_score"] <= 85

def test_zero_division_safety(base_profile):
    profile = base_profile.copy()
    profile["housing_expense"] = 0
    profile["utilities_expense"] = 0
    profile["food_expense"] = 0
    profile["transportation_expense"] = 0
    profile["insurance_expense"] = 0
    
    # Expense spike with 0 essential expenses
    res1 = analyze_stress_scenario(profile, "expense_spike", {"expense_amount": 10000})
    assert res1["survival_months"] == 999.0
    
    # Job loss with 0 essential expenses and 0 EMI
    res2 = analyze_stress_scenario(profile, "job_loss", {"months": 3})
    assert res2["survival_months"] == 999.0
