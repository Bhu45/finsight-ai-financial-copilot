from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.assessment import Assessment
from app.schemas.assessment import AssessmentCreate, AssessmentResponse

router = APIRouter()

def calculate_emi(principal: float, annual_rate: float, tenure_months: int) -> float:
    if not principal or not tenure_months:
        return 0.0
    if annual_rate <= 0:
        return principal / tenure_months
        
    monthly_rate = annual_rate / 12 / 100
    emi = principal * monthly_rate * ((1 + monthly_rate) ** tenure_months) / (((1 + monthly_rate) ** tenure_months) - 1)
    return emi

@router.post("/", response_model=AssessmentResponse)
def create_assessment(assessment_in: AssessmentCreate, db: Session = Depends(get_db)):
    # 1. Create DB record
    db_obj = Assessment(**assessment_in.model_dump())
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    
    # 2. Perform base calculations
    total_income = assessment_in.monthly_income + assessment_in.other_income
    
    essential_expenses = sum([
        assessment_in.housing_expense,
        assessment_in.utilities_expense,
        assessment_in.food_expense,
        assessment_in.transportation_expense,
        assessment_in.insurance_expense,
        assessment_in.education_expense
    ])
    total_expenses = essential_expenses + assessment_in.other_expense
    disposable_income = total_income - total_expenses - assessment_in.existing_emi
    
    emergency_fund_coverage = 0.0
    if essential_expenses > 0:
        emergency_fund_coverage = assessment_in.emergency_fund / essential_expenses
    elif assessment_in.emergency_fund > 0:
        emergency_fund_coverage = 999.0 # Indicates infinite coverage basically
    
    # 3. Calculate estimated EMI for proposed loan
    estimated_emi = None
    total_repayment = None
    total_interest = None
    
    if assessment_in.loan_requested and assessment_in.loan_amount and assessment_in.loan_tenure_months:
        estimated_emi = calculate_emi(
            principal=assessment_in.loan_amount,
            annual_rate=assessment_in.annual_interest_rate or 0.0,
            tenure_months=assessment_in.loan_tenure_months
        )
        total_repayment = estimated_emi * assessment_in.loan_tenure_months
        total_interest = max(0.0, total_repayment - assessment_in.loan_amount)
        
    # 4. Construct Response
    response_data = AssessmentResponse(
        **db_obj.__dict__,
        total_income=total_income,
        total_expenses=total_expenses,
        disposable_income=disposable_income,
        emergency_fund_coverage=emergency_fund_coverage,
        estimated_emi=estimated_emi,
        total_repayment=total_repayment,
        total_interest=total_interest
    )
    
    return response_data
