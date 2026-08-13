from fastapi import APIRouter
from app.schemas.assessment import AssessmentCreate
from app.schemas.decision import DecisionResponse
from app.services.decision_engine import analyze_financial_profile

router = APIRouter()

@router.post("/analyze", response_model=DecisionResponse)
def analyze_decision(assessment: AssessmentCreate):
    # Convert Pydantic input to dict
    data_dict = assessment.model_dump()
    
    # Run the engine
    result = analyze_financial_profile(data_dict)
    
    return result
