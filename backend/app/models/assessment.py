from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean
from sqlalchemy.sql import func
from app.core.database import Base

class Assessment(Base):
    __tablename__ = "assessments"

    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Income
    monthly_income = Column(Float, nullable=False)
    other_income = Column(Float, default=0.0)
    income_source = Column(String, nullable=False)
    income_stability = Column(String, nullable=False)
    
    # Expenses
    housing_expense = Column(Float, default=0.0)
    utilities_expense = Column(Float, default=0.0)
    food_expense = Column(Float, default=0.0)
    transportation_expense = Column(Float, default=0.0)
    insurance_expense = Column(Float, default=0.0)
    education_expense = Column(Float, default=0.0)
    other_expense = Column(Float, default=0.0)
    
    # Debt
    existing_loan_balance = Column(Float, default=0.0)
    existing_emi = Column(Float, default=0.0)
    active_loans = Column(Integer, default=0)
    repayment_history = Column(String, nullable=False)
    
    # Savings
    savings = Column(Float, default=0.0)
    emergency_fund = Column(Float, default=0.0)
    monthly_savings = Column(Float, default=0.0)
    
    # Proposed Loan
    loan_requested = Column(Boolean, default=False)
    loan_amount = Column(Float, nullable=True)
    annual_interest_rate = Column(Float, nullable=True)
    loan_tenure_months = Column(Integer, nullable=True)
