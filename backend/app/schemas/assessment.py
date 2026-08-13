from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class AssessmentBase(BaseModel):
    # Income
    monthly_income: float = Field(..., ge=0)
    other_income: float = Field(default=0.0, ge=0)
    income_source: str
    income_stability: str
    
    # Expenses
    housing_expense: float = Field(default=0.0, ge=0)
    utilities_expense: float = Field(default=0.0, ge=0)
    food_expense: float = Field(default=0.0, ge=0)
    transportation_expense: float = Field(default=0.0, ge=0)
    insurance_expense: float = Field(default=0.0, ge=0)
    education_expense: float = Field(default=0.0, ge=0)
    other_expense: float = Field(default=0.0, ge=0)
    
    # Debt
    existing_loan_balance: float = Field(default=0.0, ge=0)
    existing_emi: float = Field(default=0.0, ge=0)
    active_loans: int = Field(default=0, ge=0)
    repayment_history: str
    
    # Savings
    savings: float = Field(default=0.0, ge=0)
    emergency_fund: float = Field(default=0.0, ge=0)
    monthly_savings: float = Field(default=0.0, ge=0)
    
    # Proposed Loan
    loan_requested: bool = False
    loan_amount: Optional[float] = Field(default=None, ge=0)
    annual_interest_rate: Optional[float] = Field(default=None, ge=0)
    loan_tenure_months: Optional[int] = Field(default=None, ge=0)

class AssessmentCreate(AssessmentBase):
    pass

class AssessmentResponse(AssessmentBase):
    id: int
    created_at: datetime
    
    # Calculated fields for response
    total_income: float
    total_expenses: float
    disposable_income: float
    emergency_fund_coverage: float
    estimated_emi: Optional[float] = None
    total_repayment: Optional[float] = None
    total_interest: Optional[float] = None
    
    class Config:
        from_attributes = True
