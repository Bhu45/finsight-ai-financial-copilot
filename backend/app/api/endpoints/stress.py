from fastapi import APIRouter
from app.schemas.stress import StressScenarioRequest, StressScenarioResponse
from app.services.stress_engine import analyze_stress_scenario

router = APIRouter()

@router.post("/analyze", response_model=StressScenarioResponse)
def analyze_stress(request: StressScenarioRequest):
    result = analyze_stress_scenario(
        request.original_profile,
        request.scenario,
        {
            "income_drop_percent": request.income_drop_percent,
            "expense_amount": request.expense_amount,
            "loan_amount": request.loan_amount,
            "interest_rate": request.interest_rate,
            "tenure_months": request.tenure_months,
            "months": request.months
        }
    )
    return result
