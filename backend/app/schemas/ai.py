from pydantic import BaseModel
from typing import List, Optional

class AIExplanationResponse(BaseModel):
    summary: str
    why_this_score: List[str]
    strengths: List[str]
    risks: List[str]
    action_items: List[str]
    loan_explanation: Optional[str] = None
    disclaimer: str
