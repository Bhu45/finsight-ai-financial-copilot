from pydantic import BaseModel
from typing import Dict, Any, List, Optional

class StressScenarioRequest(BaseModel):
    original_profile: Dict[str, Any]
    scenario: str  # "income_drop", "expense_spike", "new_loan", "job_loss"
    
    # Scenario specific parameters
    income_drop_percent: Optional[float] = None
    expense_amount: Optional[float] = None
    loan_amount: Optional[float] = None
    interest_rate: Optional[float] = None
    tenure_months: Optional[int] = None
    months: Optional[int] = None

class StressMetrics(BaseModel):
    health_score: int
    disposable_income: float
    debt_burden: float
    savings_buffer: float

class StressScenarioResponse(BaseModel):
    scenario: str
    baseline: StressMetrics
    stressed: StressMetrics
    score_change: int
    resilience_score: int
    resilience_label: str
    cashflow_drop_pct: float
    survival_months: Optional[float] = None
    explanations: List[str]
    recommendations: List[str]
