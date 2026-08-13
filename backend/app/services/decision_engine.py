from typing import Dict, Any, List, Optional

# Definitions
def calculate_total_income(monthly: float, other: float) -> float:
    return monthly + other

def calculate_total_expenses(housing: float, utilities: float, food: float, transport: float, insurance: float, education: float, other: float) -> float:
    return housing + utilities + food + transport + insurance + education + other

def calculate_essential_expenses(housing: float, utilities: float, food: float, transport: float, insurance: float) -> float:
    return housing + utilities + food + transport + insurance

def calculate_disposable_income(total_income: float, total_expenses: float, existing_emi: float) -> float:
    return total_income - total_expenses - existing_emi

# Ratios and Raw Metrics
def calculate_dti(existing_emi: float, total_income: float) -> float:
    if total_income <= 0:
        return 1.0 if existing_emi > 0 else 0.0
    return existing_emi / total_income

def calculate_emergency_coverage(emergency_fund: float, essential_expenses: float) -> float:
    if essential_expenses <= 0:
        return 999.0 if emergency_fund > 0 else 0.0
    return emergency_fund / essential_expenses

def calculate_savings_rate(monthly_savings: float, total_income: float) -> float:
    if total_income <= 0:
        return 0.0
    return monthly_savings / total_income

def calculate_disposable_ratio(disposable_income: float, total_income: float) -> float:
    if total_income <= 0:
        return -1.0 if disposable_income < 0 else 0.0
    return disposable_income / total_income

# Scoring Functions (0 to 100)
def score_debt_burden(dti: float) -> int:
    # dti is decimal (e.g., 0.25 = 25%)
    dti_pct = dti * 100
    if dti_pct <= 20: return 100
    if dti_pct <= 35: return 80
    if dti_pct <= 45: return 55
    if dti_pct <= 60: return 25
    return 0

def score_emergency_fund(coverage_months: float) -> int:
    if coverage_months >= 6: return 100
    if coverage_months >= 3: return 80
    if coverage_months >= 1: return 50
    return 20

def score_savings_rate(savings_rate: float) -> int:
    rate_pct = savings_rate * 100
    if rate_pct >= 20: return 100
    if rate_pct >= 10: return 80
    if rate_pct >= 5: return 55
    return 25

def score_disposable_income(disposable_ratio: float) -> int:
    ratio_pct = disposable_ratio * 100
    if ratio_pct >= 30: return 100
    if ratio_pct >= 20: return 80
    if ratio_pct >= 10: return 55
    if ratio_pct > 0: return 25
    return 0

def score_income_stability(stability: str) -> int:
    mapping = {
        "Very stable": 100,
        "Mostly stable": 80,
        "Variable": 55,
        "Highly variable": 30
    }
    return mapping.get(stability, 55)

def score_repayment_history(history: str) -> int:
    mapping = {
        "Always on time": 100,
        "Mostly on time": 80,
        "Occasional late payments": 55,
        "Frequent late payments": 25,
        "No credit history": 60
    }
    return mapping.get(history, 60)

# Aggregated Scoring
def calculate_health_score(debt_score: int, emergency_score: int, savings_score: int, income_score: int, repayment_score: int, disposable_score: int) -> int:
    score = (
        debt_score * 0.25 +
        emergency_score * 0.20 +
        savings_score * 0.15 +
        income_score * 0.15 +
        repayment_score * 0.15 +
        disposable_score * 0.10
    )
    return int(round(score))

def calculate_risk_score(health_score: int) -> int:
    return max(0, min(100, 100 - health_score))

def get_risk_category(risk_score: int) -> str:
    if risk_score <= 20: return "Low Risk" # health 80-100
    if risk_score <= 40: return "Moderate Risk" # health 60-79
    if risk_score <= 60: return "Elevated Risk" # health 40-59
    return "High Risk" # health 0-39

# Loan Affordability
def evaluate_loan_affordability(total_income: float, total_expenses: float, existing_emi: float, proposed_emi: float) -> Dict[str, Any]:
    combined_emi = existing_emi + proposed_emi
    post_loan_emi_burden = combined_emi / total_income if total_income > 0 else 1.0
    post_loan_disposable = total_income - total_expenses - combined_emi
    
    status = ""
    reason = ""
    
    if post_loan_emi_burden > 0.45 or post_loan_disposable <= 0:
        status = "not_recommended"
        reason = "The proposed loan creates a high debt burden or leaves insufficient disposable income."
    elif post_loan_emi_burden > 0.35 and post_loan_emi_burden <= 0.45:
        status = "stretched"
        reason = "The proposed loan will stretch your monthly budget considerably."
    elif post_loan_emi_burden > 0.25 and post_loan_emi_burden <= 0.35 and post_loan_disposable > 0:
        status = "manageable_with_caution"
        reason = "The loan is manageable, but carefully monitor your monthly spending."
    elif post_loan_emi_burden <= 0.25 and post_loan_disposable > 0:
        status = "comfortably_affordable"
        reason = "The proposed loan fits comfortably within your monthly budget."
    else:
        status = "stretched"
        reason = "The loan leaves a very tight budget margin."
        
    return {
        "proposed_emi": proposed_emi,
        "combined_emi": combined_emi,
        "post_loan_emi_burden": post_loan_emi_burden,
        "post_loan_disposable_income": post_loan_disposable,
        "status": status,
        "reason": reason
    }

def calculate_borrowing_capacity(total_income: float, existing_emi: float, interest_rate: float = 12.0, tenure_months: int = 36) -> Dict[str, Any]:
    max_comfortable_emi = total_income * 0.25
    available_new_emi = max(0.0, max_comfortable_emi - existing_emi)
    
    estimated_capacity = 0.0
    if available_new_emi > 0:
        r = interest_rate / 12 / 100
        if r > 0:
            estimated_capacity = available_new_emi * ( ((1+r)**tenure_months - 1) / (r * (1+r)**tenure_months) )
        else:
            estimated_capacity = available_new_emi * tenure_months
            
    return {
        "available_new_emi": available_new_emi,
        "estimated_capacity": estimated_capacity,
        "assumed_rate": interest_rate,
        "assumed_tenure": tenure_months
    }

def generate_factor_breakdown(metrics: Dict[str, Any], scores: Dict[str, int]) -> List[Dict[str, Any]]:
    factors = []
    
    # Debt Burden
    dti_pct = metrics['dti'] * 100
    dti_status = "Strong" if dti_pct <= 20 else "Healthy" if dti_pct <= 35 else "Elevated" if dti_pct <= 45 else "High"
    dti_impact = "positive" if scores['debt'] >= 80 else "negative"
    dti_expl = "A low share of income is committed to existing debt." if dti_impact == "positive" else "A significant portion of your income goes to debt payments, increasing financial risk."
    factors.append({"name": "Debt Burden", "value": f"{dti_pct:.1f}%", "score": scores['debt'], "status": dti_status, "impact": dti_impact, "explanation": dti_expl})

    # Emergency Fund
    ef = metrics['emergency_coverage']
    ef_status = "Strong" if ef >= 6 else "Good" if ef >= 3 else "Limited" if ef >= 1 else "Weak"
    ef_impact = "positive" if scores['emergency'] >= 80 else "negative"
    ef_expl = f"You have enough to cover {ef:.1f} months of essential expenses." if ef_impact == "positive" else "Your emergency buffer is low, leaving you vulnerable to unexpected expenses."
    factors.append({"name": "Emergency Fund", "value": f"{ef:.1f} months", "score": scores['emergency'], "status": ef_status, "impact": ef_impact, "explanation": ef_expl})

    # Savings Rate
    sr_pct = metrics['savings_rate'] * 100
    sr_status = "Strong" if sr_pct >= 20 else "Healthy" if sr_pct >= 10 else "Moderate" if sr_pct >= 5 else "Weak"
    sr_impact = "positive" if scores['savings'] >= 80 else "negative"
    sr_expl = "You are consistently saving a strong portion of your income." if sr_impact == "positive" else "Your monthly savings rate is lower than recommended for long-term growth."
    factors.append({"name": "Savings Rate", "value": f"{sr_pct:.1f}%", "score": scores['savings'], "status": sr_status, "impact": sr_impact, "explanation": sr_expl})

    return factors

def analyze_financial_profile(data: Dict[str, Any]) -> Dict[str, Any]:
    # 1. Base Calcs
    t_inc = calculate_total_income(data.get('monthly_income', 0), data.get('other_income', 0))
    t_exp = calculate_total_expenses(
        data.get('housing_expense', 0), data.get('utilities_expense', 0), data.get('food_expense', 0),
        data.get('transportation_expense', 0), data.get('insurance_expense', 0), data.get('education_expense', 0),
        data.get('other_expense', 0)
    )
    e_exp = calculate_essential_expenses(
        data.get('housing_expense', 0), data.get('utilities_expense', 0), data.get('food_expense', 0),
        data.get('transportation_expense', 0), data.get('insurance_expense', 0)
    )
    disp = calculate_disposable_income(t_inc, t_exp, data.get('existing_emi', 0))
    
    # 2. Metrics
    dti = calculate_dti(data.get('existing_emi', 0), t_inc)
    cov = calculate_emergency_coverage(data.get('emergency_fund', 0), e_exp)
    sav = calculate_savings_rate(data.get('monthly_savings', 0), t_inc)
    disp_ratio = calculate_disposable_ratio(disp, t_inc)
    
    metrics = {'dti': dti, 'emergency_coverage': cov, 'savings_rate': sav, 'disposable_ratio': disp_ratio}
    
    # 3. Scores
    s_debt = score_debt_burden(dti)
    s_emg = score_emergency_fund(cov)
    s_sav = score_savings_rate(sav)
    s_disp = score_disposable_income(disp_ratio)
    s_inc = score_income_stability(data.get('income_stability', ''))
    s_rep = score_repayment_history(data.get('repayment_history', ''))
    
    scores = {'debt': s_debt, 'emergency': s_emg, 'savings': s_sav, 'disposable': s_disp, 'income': s_inc, 'repayment': s_rep}
    
    # 4. Final Scores
    health = calculate_health_score(s_debt, s_emg, s_sav, s_inc, s_rep, s_disp)
    risk = calculate_risk_score(health)
    cat = get_risk_category(risk)
    
    # 5. Recommendations & Breakdown
    factors = generate_factor_breakdown(metrics, scores)
    
    overall_status = "HEALTHY"
    if health < 60: overall_status = "HIGH CAUTION"
    elif health < 80: overall_status = "CAUTION"
    
    overall_rec = {
        "status": overall_status,
        "message": "Good financial position with manageable debt and adequate buffer." if overall_status == "HEALTHY" else 
                   "Some financial indicators need attention before taking additional debt." if overall_status == "CAUTION" else
                   "The current financial profile suggests that taking additional debt may put pressure on monthly cash flow."
    }
    
    # 6. Affordability
    loan_affordability = {"status": "not_applicable"}
    loan_rec = None
    if data.get("loan_requested"):
        # basic emi formula
        p = data.get("loan_amount", 0)
        rate = data.get("annual_interest_rate", 0) / 12 / 100
        n = data.get("loan_tenure_months", 1)
        proposed_emi = (p * rate * ((1+rate)**n)) / (((1+rate)**n) - 1) if rate > 0 else p/n if n>0 else 0
        
        loan_affordability = evaluate_loan_affordability(t_inc, t_exp, data.get('existing_emi', 0), proposed_emi)
        loan_rec = {
            "recommendation": loan_affordability["status"],
            "reason": loan_affordability["reason"]
        }
        
    borrow_rate = data.get('annual_interest_rate') or 12.0
    borrow_tenure = data.get('loan_tenure_months') or 36
    borrow_cap = calculate_borrowing_capacity(t_inc, data.get('existing_emi', 0), borrow_rate, borrow_tenure)
    
    return {
        "health_score": health,
        "risk_score": risk,
        "risk_category": cat,
        "dti": {"value": dti, "percentage": dti * 100},
        "emi_burden": {"value": dti, "percentage": dti * 100},
        "emergency_fund": {"coverage_months": cov},
        "savings_rate": {"value": sav, "percentage": sav * 100},
        "disposable_income": {"value": disp, "ratio": disp_ratio},
        "loan_affordability": loan_affordability,
        "borrowing_capacity": borrow_cap,
        "factors": factors,
        "overall_recommendation": overall_rec,
        "loan_recommendation": loan_rec
    }
