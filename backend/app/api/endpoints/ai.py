from fastapi import APIRouter
from typing import Dict, Any
from app.schemas.ai import AIExplanationResponse
from app.services.ai_explanation import generate_explanation

router = APIRouter()

@router.post("/explanation", response_model=AIExplanationResponse)
def get_ai_explanation(decision_data: Dict[str, Any]):
    # Note: We accept the structured decision data dictionary
    # The AI engine does NOT recalculate any deterministic values.
    
    explanation = generate_explanation(decision_data)
    return explanation
