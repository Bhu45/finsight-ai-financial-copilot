"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { assessmentSchema, AssessmentFormValues } from "./AssessmentSchema";
import { DEMO_PROFILES } from "./DemoProfiles";
import { submitAssessment } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
const STEPS = ["Income", "Expenses", "Existing Debt", "Savings", "Proposed Loan", "Review"];

export function AssessmentForm() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<AssessmentFormValues>({
    resolver: zodResolver(assessmentSchema) as any,
    defaultValues: {
      monthly_income: 0,
      other_income: 0,
      income_source: "Salaried",
      income_stability: "Very stable",
      housing_expense: 0,
      utilities_expense: 0,
      food_expense: 0,
      transportation_expense: 0,
      insurance_expense: 0,
      education_expense: 0,
      other_expense: 0,
      existing_loan_balance: 0,
      existing_emi: 0,
      active_loans: 0,
      repayment_history: "Always on time",
      savings: 0,
      emergency_fund: 0,
      monthly_savings: 0,
      loan_requested: false,
      loan_amount: 0,
      annual_interest_rate: 0,
      loan_tenure_months: 12,
    },
    mode: "onTouched",
  });

  const loadProfile = (profileKey: keyof typeof DEMO_PROFILES) => {
    form.reset({ ...form.getValues(), ...DEMO_PROFILES[profileKey] });
  };

  const calculateLiveTotals = () => {
    const values = form.getValues();
    const totalIncome = (values.monthly_income || 0) + (values.other_income || 0);
    const totalExpenses =
      (values.housing_expense || 0) +
      (values.utilities_expense || 0) +
      (values.food_expense || 0) +
      (values.transportation_expense || 0) +
      (values.insurance_expense || 0) +
      (values.education_expense || 0) +
      (values.other_expense || 0);
    const disposableIncome = totalIncome - totalExpenses - (values.existing_emi || 0);
    
    let emergencyCoverage = 0;
    const essentialExpenses = totalExpenses - (values.other_expense || 0);
    if (essentialExpenses > 0) {
      emergencyCoverage = (values.emergency_fund || 0) / essentialExpenses;
    }

    return { totalIncome, totalExpenses, disposableIncome, emergencyCoverage, essentialExpenses };
  };

  const calculatePreviewEMI = () => {
    const values = form.getValues();
    if (!values.loan_requested || !values.loan_amount || !values.loan_tenure_months) return 0;
    if ((values.annual_interest_rate || 0) <= 0) return values.loan_amount / values.loan_tenure_months;
    const r = (values.annual_interest_rate || 0) / 12 / 100;
    const n = values.loan_tenure_months;
    return (values.loan_amount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  };

  const handleNext = async () => {
    let fieldsToValidate: any[] = [];
    if (currentStep === 0) fieldsToValidate = ["monthly_income", "other_income", "income_source", "income_stability"];
    if (currentStep === 1) fieldsToValidate = ["housing_expense", "utilities_expense", "food_expense", "transportation_expense", "insurance_expense", "education_expense", "other_expense"];
    if (currentStep === 2) fieldsToValidate = ["existing_loan_balance", "existing_emi", "active_loans", "repayment_history"];
    if (currentStep === 3) fieldsToValidate = ["savings", "emergency_fund", "monthly_savings"];
    if (currentStep === 4) fieldsToValidate = ["loan_requested", "loan_amount", "annual_interest_rate", "loan_tenure_months"];

    const isValid = await form.trigger(fieldsToValidate as any);
    if (isValid) {
      setCurrentStep((prev) => Math.min(prev + 1, STEPS.length - 1));
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const onSubmit = async (data: any) => {
    try {
      setIsSubmitting(true);
      setError(null);
      // 1. Submit Assessment
      const assessmentResult = await submitAssessment(data);
      
      // 2. Call Decision Engine
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api/v1";
      const decisionResponse = await fetch(`${API_BASE_URL}/decision/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!decisionResponse.ok) {
        throw new Error("Failed to analyze financial decision");
      }

      const decisionData = await decisionResponse.json();
      
      // 3. Save to session storage and route to dashboard
      sessionStorage.setItem("finsight_decision", JSON.stringify(decisionData));
      sessionStorage.setItem("finsight_decision_input", JSON.stringify(data));
      window.location.href = "/dashboard";

    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submissionResult) {
    return null; // Using router/location redirect now instead of success screen.
  }
  const { totalIncome, totalExpenses, disposableIncome, emergencyCoverage } = calculateLiveTotals();

  return (
    <div className="max-w-3xl mx-auto">
      {/* Load Demo Profiles */}
      <div className="flex flex-wrap gap-3 justify-center mb-8">
        <span className="text-sm font-medium text-slate-500 flex items-center">Load Demo:</span>
        <button onClick={() => loadProfile("HEALTHY")} type="button" className="text-sm px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full hover:bg-emerald-100 border border-emerald-200 transition-colors">Healthy Profile</button>
        <button onClick={() => loadProfile("MODERATE")} type="button" className="text-sm px-3 py-1 bg-yellow-50 text-yellow-700 rounded-full hover:bg-yellow-100 border border-yellow-200 transition-colors">Moderate Profile</button>
        <button onClick={() => loadProfile("HIGH_RISK")} type="button" className="text-sm px-3 py-1 bg-red-50 text-red-700 rounded-full hover:bg-red-100 border border-red-200 transition-colors">High Risk Profile</button>
      </div>

      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between text-sm font-medium text-slate-500 mb-2">
          <span>Step {currentStep + 1} of {STEPS.length}</span>
          <span>{STEPS[currentStep]}</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2">
          <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}></div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3 text-red-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="bg-white p-6 sm:p-10 rounded-3xl shadow-sm border border-black/5 overflow-hidden">
        <AnimatePresence mode="wait">
        
        {/* Step 1: Income */}
        {currentStep === 0 && (
          <motion.div
            key="step0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Income Details</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Monthly Take-Home (₹)</label>
              <input type="number" {...form.register("monthly_income", { valueAsNumber: true })} className="w-full border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2.5" />
              {form.formState.errors.monthly_income && <p className="text-red-500 text-xs mt-1">{form.formState.errors.monthly_income.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Other Monthly Income (₹)</label>
              <input type="number" {...form.register("other_income", { valueAsNumber: true })} className="w-full border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2.5" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Income Source</label>
              <select {...form.register("income_source")} className="w-full border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2.5">
                <option value="Salaried">Salaried</option>
                <option value="Self-employed">Self-employed</option>
                <option value="Business">Business</option>
                <option value="Freelance">Freelance</option>
                <option value="Student / Other">Student / Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Income Stability</label>
              <select {...form.register("income_stability")} className="w-full border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2.5">
                <option value="Very stable">Very stable</option>
                <option value="Mostly stable">Mostly stable</option>
                <option value="Variable">Variable</option>
                <option value="Highly variable">Highly variable</option>
              </select>
            </div>
          </div>
          </motion.div>
        )}

        {/* Step 2: Expenses */}
        {currentStep === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Monthly Expenses</h2>
          <p className="text-slate-500 mb-6 text-sm">Include average monthly amounts.</p>
          
          <div className="grid sm:grid-cols-2 gap-6 mb-8">
            {["housing_expense", "utilities_expense", "food_expense", "transportation_expense", "insurance_expense", "education_expense", "other_expense"].map((field) => (
              <div key={field}>
                <label className="block text-sm font-medium text-slate-700 mb-2 capitalize">{field.replace("_", " ")} (₹)</label>
                <input type="number" {...form.register(field as any, { valueAsNumber: true })} className="w-full border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2.5" />
              </div>
            ))}
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-600">Total Income:</span>
              <span className="font-medium">{formatCurrency(totalIncome)}</span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-600">Total Expenses:</span>
              <span className="font-medium text-red-600">-{formatCurrency(totalExpenses)}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 pt-2 border-t border-slate-200 mt-2">
              <span>Preview Disposable Income:</span>
              <span className={disposableIncome > 0 ? "text-emerald-600" : "text-red-600"}>{formatCurrency(disposableIncome)}</span>
            </div>
          </div>
          </motion.div>
        )}

        {/* Step 3: Existing Debt */}
        {currentStep === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Existing Debt</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Total Loan Balance (₹)</label>
              <input type="number" {...form.register("existing_loan_balance", { valueAsNumber: true })} className="w-full border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2.5" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Total Monthly EMI (₹)</label>
              <input type="number" {...form.register("existing_emi", { valueAsNumber: true })} className="w-full border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2.5" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Number of Active Loans</label>
              <input type="number" {...form.register("active_loans", { valueAsNumber: true })} className="w-full border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2.5" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Repayment History</label>
              <select {...form.register("repayment_history")} className="w-full border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2.5">
                <option value="Always on time">Always on time</option>
                <option value="Mostly on time">Mostly on time</option>
                <option value="Occasional late payments">Occasional late payments</option>
                <option value="Frequent late payments">Frequent late payments</option>
                <option value="No credit history">No credit history</option>
              </select>
            </div>
          </div>
          </motion.div>
        )}

        {/* Step 4: Savings */}
        {currentStep === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Savings & Buffer</h2>
          <div className="grid sm:grid-cols-2 gap-6 mb-8">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Current General Savings (₹)</label>
              <input type="number" {...form.register("savings", { valueAsNumber: true })} className="w-full border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2.5" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Emergency Fund (₹)</label>
              <input type="number" {...form.register("emergency_fund", { valueAsNumber: true })} className="w-full border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2.5" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Monthly Contributions (₹)</label>
              <input type="number" {...form.register("monthly_savings", { valueAsNumber: true })} className="w-full border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2.5" />
            </div>
          </div>
          
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-900 mb-1">Emergency Fund Coverage: {emergencyCoverage.toFixed(1)} months</p>
              <p className="text-xs text-blue-700">This metric shows how many months of essential expenses your emergency fund can cover if you lose your income. A safe buffer is typically 3-6 months.</p>
            </div>
          </div>
          </motion.div>
        )}

        {/* Step 5: Proposed Loan */}
        {currentStep === 4 && (
          <motion.div
            key="step4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Proposed Loan (Optional)</h2>
          
          <div className="mb-6 flex items-center gap-3">
            <input type="checkbox" id="loan_requested" {...form.register("loan_requested")} className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
            <label htmlFor="loan_requested" className="text-slate-700 font-medium cursor-pointer">I want to evaluate a new loan</label>
          </div>

          {form.watch("loan_requested") && (
            <>
              <div className="grid sm:grid-cols-2 gap-6 mb-8">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Loan Amount (₹)</label>
                  <input type="number" {...form.register("loan_amount", { valueAsNumber: true })} className="w-full border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2.5" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Annual Interest Rate (%)</label>
                  <input type="number" step="0.1" {...form.register("annual_interest_rate", { valueAsNumber: true })} className="w-full border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2.5" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Tenure</label>
                  <select {...form.register("loan_tenure_months", { valueAsNumber: true })} className="w-full border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 border p-2.5">
                    <option value={3}>3 months</option>
                    <option value={6}>6 months</option>
                    <option value={12}>12 months</option>
                    <option value={24}>24 months</option>
                    <option value={36}>36 months</option>
                    <option value={48}>48 months</option>
                    <option value={60}>60 months</option>
                  </select>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-3">Estimated Loan Impact</p>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Monthly EMI</p>
                    <p className="font-bold text-lg text-slate-900">{formatCurrency(calculatePreviewEMI())}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Total Repayment</p>
                    <p className="font-bold text-lg text-slate-900">{formatCurrency(calculatePreviewEMI() * (form.watch("loan_tenure_months") || 1))}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Remaining Disposable</p>
                    <p className={`font-bold text-lg ${disposableIncome - calculatePreviewEMI() < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                      {formatCurrency(disposableIncome - calculatePreviewEMI())}
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
          </motion.div>
        )}

        {/* Step 6: Review */}
        {currentStep === 5 && (
          <motion.div
            key="step5"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Review Information</h2>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <p className="text-sm text-slate-500">Total Income</p>
                <p className="font-medium">{formatCurrency(totalIncome)}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Expenses</p>
                <p className="font-medium">{formatCurrency(totalExpenses)}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Existing EMI</p>
                <p className="font-medium">{formatCurrency(form.watch("existing_emi") || 0)}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Savings & Buffer</p>
                <p className="font-medium">{formatCurrency((form.watch("savings") || 0) + (form.watch("emergency_fund") || 0))}</p>
              </div>
            </div>

            {form.watch("loan_requested") && (
              <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl">
                <p className="text-sm font-semibold text-blue-900 mb-3">Proposed Loan Details</p>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-blue-700">Amount</p>
                    <p className="font-medium text-blue-900">{formatCurrency(form.watch("loan_amount") || 0)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-blue-700">Interest / Tenure</p>
                    <p className="font-medium text-blue-900">{form.watch("annual_interest_rate")}% for {form.watch("loan_tenure_months")}mo</p>
                  </div>
                  <div>
                    <p className="text-xs text-blue-700">Est. EMI</p>
                    <p className="font-medium text-blue-900">{formatCurrency(calculatePreviewEMI())}</p>
                  </div>
                </div>
              </div>
            )}
            
            <p className="text-xs text-slate-500 text-center">
              FinSight processes synthetic and demo data for prototype evaluation. Real financial data is not required.
            </p>
          </div>
          </motion.div>
        )}
        </AnimatePresence>

        {/* Form Actions */}
        <div className="mt-10 pt-6 border-t border-black/5 flex justify-between items-center relative z-10">
          {currentStep > 0 ? (
            <motion.button whileTap={{ scale: 0.95 }} type="button" onClick={handleBack} className="px-6 py-2.5 border border-black/10 text-[#1d1d1f] font-medium rounded-xl hover:bg-black/5 transition-colors">
              Back
            </motion.button>
          ) : <div></div>}
          
          {currentStep < STEPS.length - 1 ? (
            <motion.button whileTap={{ scale: 0.95 }} type="button" onClick={handleNext} className="px-6 py-2.5 bg-[#1d1d1f] hover:bg-black text-white font-medium rounded-xl transition-colors">
              Continue
            </motion.button>
          ) : (
            <motion.button whileTap={{ scale: 0.95 }} type="submit" disabled={isSubmitting} className="px-8 py-3 bg-[#0071e3] hover:bg-[#0077ED] text-white font-medium rounded-xl shadow-sm transition-colors flex items-center gap-2">
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
              {isSubmitting ? "Analyzing..." : "Analyze My Financial Health"}
            </motion.button>
          )}
        </div>
      </form>
    </div>
  );
}
