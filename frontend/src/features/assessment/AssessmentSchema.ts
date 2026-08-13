import { z } from "zod";

export const assessmentSchema = z.object({
  // Step 1: Income
  monthly_income: z.number().min(0, "Income cannot be negative"),
  other_income: z.number().min(0).default(0),
  income_source: z.enum(["Salaried", "Self-employed", "Business", "Freelance", "Student / Other"]),
  income_stability: z.enum(["Very stable", "Mostly stable", "Variable", "Highly variable"]),

  // Step 2: Expenses
  housing_expense: z.number().min(0).default(0),
  utilities_expense: z.number().min(0).default(0),
  food_expense: z.number().min(0).default(0),
  transportation_expense: z.number().min(0).default(0),
  insurance_expense: z.number().min(0).default(0),
  education_expense: z.number().min(0).default(0),
  other_expense: z.number().min(0).default(0),

  // Step 3: Debt
  existing_loan_balance: z.number().min(0).default(0),
  existing_emi: z.number().min(0).default(0),
  active_loans: z.number().min(0).default(0),
  repayment_history: z.enum([
    "Always on time",
    "Mostly on time",
    "Occasional late payments",
    "Frequent late payments",
    "No credit history",
  ]),

  // Step 4: Savings
  savings: z.number().min(0).default(0),
  emergency_fund: z.number().min(0).default(0),
  monthly_savings: z.number().min(0).default(0),

  // Step 5: Proposed Loan
  loan_requested: z.boolean().default(false),
  loan_amount: z.number().min(0).optional().nullable(),
  annual_interest_rate: z.number().min(0).optional().nullable(),
  loan_tenure_months: z.number().min(0).optional().nullable(),
});

export type AssessmentFormValues = z.infer<typeof assessmentSchema>;
