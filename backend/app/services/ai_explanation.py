import os
import json
import logging
from pydantic import ValidationError
from google import genai
from google.genai import types
from app.schemas.ai import AIExplanationResponse

logger = logging.getLogger(__name__)

def generate_fallback_explanation(decision_data: dict) -> AIExplanationResponse:
    """Deterministic fallback if AI fails or key is missing."""
    health_score = decision_data.get("health_score", 0)
    factors = decision_data.get("factors", [])
    
    strengths = [f["name"] for f in factors if f["impact"] == "positive"]
    risks = [f["name"] for f in factors if f["impact"] == "negative"]
    
    if health_score >= 80:
        summary = "Your financial profile is strong, indicating excellent cash-flow resilience and manageable debt."
        action_items = ["Maintain your healthy savings rate", "Ensure emergency funds grow with your expenses"]
    elif health_score >= 60:
        summary = "Your financial profile is moderate. You have decent indicators but room for improvement."
        action_items = ["Review your monthly expenses to increase savings", "Avoid taking on unnecessary new debt"]
    else:
        summary = "Your financial profile shows significant risks, primarily driven by high debt or lack of emergency savings."
        action_items = ["Prioritize building an emergency fund", "Focus on paying down high-interest debt"]

    return AIExplanationResponse(
        summary=summary,
        why_this_score=[f"{f['name']}: {f['explanation']}" for f in factors],
        strengths=strengths if strengths else ["No major strengths identified."],
        risks=risks if risks else ["No major risks identified."],
        action_items=action_items,
        loan_explanation=decision_data.get("loan_recommendation", {}).get("reason") if decision_data.get("loan_recommendation") else None,
        disclaimer="This is a deterministic fallback explanation. AI explanation is temporarily unavailable."
    )

def generate_explanation(decision_data: dict) -> AIExplanationResponse:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        logger.warning("GEMINI_API_KEY missing. Using deterministic fallback.")
        return generate_fallback_explanation(decision_data)

    model_name = os.getenv("GEMINI_MODEL", "gemini-3.1-flash-lite")
    
    try:
        client = genai.Client(api_key=api_key)
    except Exception as e:
        logger.warning(f"Failed to initialize GenAI client: {e}")
        return generate_fallback_explanation(decision_data)

    prompt = f"""
You are FinSight's financial explanation assistant.
You are explaining results produced by a deterministic financial decision engine.
You MUST NOT recalculate, change, reinterpret, override, or invent any financial value.
Use only the structured data supplied to you.

Explain:
1. what the score means
2. the strongest positive factors
3. the most important risks
4. what the user should improve
5. how the proposed loan affects affordability, if applicable

Use simple language.
Do not claim loan approval or rejection.
Do not provide regulated financial advice.
Do not recommend specific financial products, stocks, securities, cryptocurrencies, or investment trades.
Do not invent missing information.
If data is insufficient, explicitly say so.

DECISION DATA:
{json.dumps(decision_data, indent=2)}
"""

    try:
        # Request structured JSON output using the Pydantic schema
        response = client.models.generate_content(
            model=model_name,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=AIExplanationResponse,
            ),
        )
        
        # Parse the JSON returned by the model
        parsed = json.loads(response.text)
        validated_response = AIExplanationResponse(**parsed)
        return validated_response
        
    except Exception as e:
        logger.error(f"Gemini API or Validation failed: {e}")
        return generate_fallback_explanation(decision_data)
