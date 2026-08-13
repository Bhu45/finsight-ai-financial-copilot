from pydantic import BaseModel
from typing import List, Optional

class FactorDetail(BaseModel):
    name: str
    value: str
    score: int
    status: str
    impact: str
    explanation: str

class DecisionResponse(BaseModel):
    health_score: int
    risk_score: int
    risk_category: str
    
    dti: dict
    emi_burden: dict
    emergency_fund: dict
    savings_rate: dict
    disposable_income: dict
    
    loan_affordability: dict
    borrowing_capacity: dict
    
    factors: List[FactorDetail]
    
    overall_recommendation: dict
    loan_recommendation: Optional[dict] = None
