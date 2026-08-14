import copy
from typing import Dict, Any
from app.services.decision_engine import analyze_financial_profile, calculate_total_expenses, calculate_essential_expenses

def calculate_resilience_score(baseline_health: int, stressed_health: int, stressed_disposable: float, buffer_exhausted: bool, cashflow_drop_pct: float, stressed_dti: float, baseline_dti: float) -> int:
    base_resilience = stressed_health
    health_drop = max(0, baseline_health - stressed_health)
    health_drop_penalty = 0.5 * health_drop
    
    cashflow_penalty = 20 if stressed_disposable < 0 else 0
    buffer_penalty = 20 if buffer_exhausted else 0
    
    cashflow_drop_penalty = 0
    if cashflow_drop_pct > 50:
        cashflow_drop_penalty = 20
    elif cashflow_drop_pct > 30:
        cashflow_drop_penalty = 15
    elif cashflow_drop_pct > 20:
        cashflow_drop_penalty = 10
    elif cashflow_drop_pct > 10:
        cashflow_drop_penalty = 5
        
    debt_penalty = 0
    dti_increase = stressed_dti - baseline_dti
    if dti_increase > 20:
        debt_penalty = 15
    elif dti_increase > 10:
        debt_penalty = 10
    elif dti_increase > 5:
        debt_penalty = 5
    
    resilience_score = base_resilience - health_drop_penalty - cashflow_penalty - buffer_penalty - cashflow_drop_penalty - debt_penalty
    return max(0, min(100, int(round(resilience_score))))

def get_resilience_label(score: int) -> str:
    if score >= 80:
        return "RESILIENT"
    elif score >= 40:
        return "VULNERABLE"
    return "HIGHLY VULNERABLE"

def generate_explanations(baseline: dict, stressed: dict, scenario: str, survival_months: float = None, cashflow_drop_pct: float = 0) -> list:
    explanations = []
    
    baseline_disp = baseline.get('disposable_income', {}).get('value', 0)
    stressed_disp = stressed.get('disposable_income', {}).get('value', 0)
    
    if scenario == "income_drop":
        if stressed_disp < 0:
            explanations.append(f"A 20% income reduction completely eliminates your disposable cash flow, reducing your financial resilience.")
        else:
            explanations.append(f"Your Health Score remains strong, but a 20% income reduction cuts disposable cash from ₹{baseline_disp:,.0f} to ₹{stressed_disp:,.0f}, reducing your financial resilience.")
            
    # Debt Burden
    stressed_dti = stressed.get('dti', {}).get('percentage', 0)
    baseline_dti = baseline.get('dti', {}).get('percentage', 0)
    
    if stressed_dti > 40:
        if scenario == 'new_loan':
            explanations.append(f"Your debt burden would increase to {stressed_dti:.1f}% because the new EMI consumes a large share of your income.")
        else:
            explanations.append(f"Your debt burden is elevated at {stressed_dti:.1f}%, meaning fixed payments consume a critical share of your remaining income.")

    # Cashflow
    if scenario != "income_drop":
        if stressed_disp < 0:
            explanations.append("Your projected expenses and debt payments exceed your monthly income under this scenario, resulting in a negative cash flow.")
        elif cashflow_drop_pct > 30:
            explanations.append(f"Your disposable income drops significantly by {cashflow_drop_pct:.1f}%, reducing your ability to save or handle further unexpected costs.")
        
    # Buffer
    if survival_months is not None:
        if survival_months <= 0:
            explanations.append("Your available savings buffer would be completely exhausted by this scenario.")
        elif survival_months < 3:
            explanations.append(f"Your remaining savings would only cover essential expenses for about {survival_months:.1f} months, leaving a limited safety net.")

    # General strength
    if stressed.get('health_score', 0) >= 80 and stressed_disp > 0:
        explanations.append("Your financial profile remains strong because your cash flow and savings buffers can comfortably absorb the impact.")
        
    if not explanations:
        explanations.append("The scenario causes noticeable changes to your finances but avoids critical thresholds.")
        
    return explanations[:3]

def generate_recommendations(stressed: dict, buffer_exhausted: bool) -> list:
    recs = []
    
    stressed_disp = stressed.get('disposable_income', {}).get('value', 0)
    if stressed_disp < 0:
        recs.append("Reduce discretionary expenses immediately to improve monthly cash flow.")
        recs.append("Avoid taking on any new debt until monthly cash flow becomes positive again.")
        
    stressed_dti = stressed.get('dti', {}).get('percentage', 0)
    if stressed_dti > 40:
        recs.append("Prioritize paying down existing EMI obligations to lower your debt burden.")
        recs.append("Avoid adding another large fixed monthly payment.")
        
    if buffer_exhausted or stressed.get('emergency_fund', {}).get('coverage_months', 0) < 3:
        recs.append("Build emergency savings toward at least 3 months of essential expenses.")
        recs.append("Maintain a dedicated emergency buffer before taking additional debt.")
        
    savings_rate = stressed.get('savings_rate', {}).get('percentage', 0)
    if savings_rate < 10 and stressed_disp >= 0:
        recs.append("Increase monthly savings contribution gradually to build resilience.")
        
    if not recs:
        recs.append("Continue maintaining your strong savings habits and balanced debt levels.")
        
    # Return 2-3 relevant ones
    return list(dict.fromkeys(recs))[:3]

def analyze_stress_scenario(original_profile: Dict[str, Any], scenario: str, params: Dict[str, Any]) -> Dict[str, Any]:
    baseline_result = analyze_financial_profile(original_profile)
    stressed_profile = copy.deepcopy(original_profile)
    
    survival_months = None
    buffer_exhausted = False
    
    if scenario == "income_drop":
        drop_pct = params.get("income_drop_percent", 20) / 100.0
        stressed_profile["monthly_income"] = stressed_profile.get("monthly_income", 0) * (1 - drop_pct)
        stressed_profile["other_income"] = stressed_profile.get("other_income", 0) * (1 - drop_pct)
        
    elif scenario == "expense_spike":
        expense = params.get("expense_amount", 50000)
        current_savings = stressed_profile.get("savings", 0)
        current_emergency = stressed_profile.get("emergency_fund", 0)
        
        remaining_savings = max(0, current_savings - expense)
        stressed_profile["savings"] = remaining_savings
        # Emergency fund is capped by remaining total savings to prevent double counting
        stressed_profile["emergency_fund"] = min(current_emergency, remaining_savings)
        
        e_exp = calculate_essential_expenses(
            stressed_profile.get('housing_expense', 0), stressed_profile.get('utilities_expense', 0), 
            stressed_profile.get('food_expense', 0), stressed_profile.get('transportation_expense', 0), 
            stressed_profile.get('insurance_expense', 0)
        )
        if e_exp > 0:
            survival_months = remaining_savings / e_exp
        else:
            survival_months = 999.0 if remaining_savings > 0 else 0.0
            
        if remaining_savings <= 0:
            buffer_exhausted = True
            
    elif scenario == "new_loan":
        p = params.get("loan_amount", 0)
        rate = params.get("interest_rate", 12.0) / 12 / 100
        n = params.get("tenure_months", 36)
        
        proposed_emi = 0
        if rate > 0 and n > 0:
            proposed_emi = (p * rate * ((1+rate)**n)) / (((1+rate)**n) - 1)
        elif n > 0:
            proposed_emi = p / n
            
        stressed_profile["existing_emi"] = stressed_profile.get("existing_emi", 0) + proposed_emi
        
    elif scenario == "job_loss":
        months = params.get("months", 3)
        stressed_profile["monthly_income"] = 0
        stressed_profile["other_income"] = 0
        
        e_exp = calculate_essential_expenses(
            stressed_profile.get('housing_expense', 0), stressed_profile.get('utilities_expense', 0), 
            stressed_profile.get('food_expense', 0), stressed_profile.get('transportation_expense', 0), 
            stressed_profile.get('insurance_expense', 0)
        )
        existing_emi = stressed_profile.get("existing_emi", 0)
        
        monthly_shortfall = e_exp + existing_emi
        available_savings = stressed_profile.get("savings", 0)
        
        if monthly_shortfall > 0:
            survival_months = available_savings / monthly_shortfall
        else:
            survival_months = 999.0 if available_savings > 0 else 0.0
            
        total_shortfall = monthly_shortfall * months
        remaining_savings_after_period = max(0, available_savings - total_shortfall)
        
        if remaining_savings_after_period <= 0:
            buffer_exhausted = True

    stressed_result = analyze_financial_profile(stressed_profile)
    
    baseline_health = baseline_result["health_score"]
    stressed_health = stressed_result["health_score"]
    
    score_change = stressed_health - baseline_health
    
    baseline_disp = baseline_result.get("disposable_income", {}).get("value", 0)
    stressed_disp = stressed_result.get("disposable_income", {}).get("value", 0)
    
    baseline_dti = baseline_result.get("dti", {}).get("percentage", 0)
    stressed_dti = stressed_result.get("dti", {}).get("percentage", 0)
    
    cashflow_drop_pct = 0.0
    if baseline_disp > 0:
        cashflow_drop_pct = ((baseline_disp - stressed_disp) / baseline_disp) * 100
    elif baseline_disp <= 0 and stressed_disp < baseline_disp:
        cashflow_drop_pct = 100.0  # Massive drop if already negative
        
    resilience_score = calculate_resilience_score(
        baseline_health, stressed_health, stressed_disp, buffer_exhausted, 
        cashflow_drop_pct, stressed_dti, baseline_dti
    )
    resilience_label = get_resilience_label(resilience_score)
    
    explanations = generate_explanations(baseline_result, stressed_result, scenario, survival_months, cashflow_drop_pct)
    recommendations = generate_recommendations(stressed_result, buffer_exhausted)
    
    def extract_metrics(res):
        return {
            "health_score": res["health_score"],
            "disposable_income": res["disposable_income"]["value"],
            "debt_burden": res["dti"]["percentage"],
            "savings_buffer": res["emergency_fund"]["coverage_months"]
        }
        
    return {
        "scenario": scenario,
        "baseline": extract_metrics(baseline_result),
        "stressed": extract_metrics(stressed_result),
        "score_change": score_change,
        "resilience_score": resilience_score,
        "resilience_label": resilience_label,
        "cashflow_drop_pct": cashflow_drop_pct,
        "survival_months": survival_months,
        "explanations": explanations,
        "recommendations": recommendations
    }
