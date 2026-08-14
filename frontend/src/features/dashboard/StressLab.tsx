"use client";

import React, { useState } from "react";
import { analyzeStress } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { Activity, ShieldAlert, TrendingDown, Briefcase, IndianRupee, AlertTriangle, ShieldCheck, Zap, ChevronRight, ArrowRight, CheckCircle2 } from "lucide-react";

interface StressLabProps {
  originalProfile: any;
}

export function StressLab({ originalProfile }: StressLabProps) {
  const [activeScenario, setActiveScenario] = useState("income_drop");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Scenario specific states
  const [incomeDropPercent, setIncomeDropPercent] = useState(20);
  const [expenseAmount, setExpenseAmount] = useState(50000);
  const [loanAmount, setLoanAmount] = useState(500000);
  const [loanRate, setLoanRate] = useState(12.0);
  const [loanTenure, setLoanTenure] = useState(48);
  const [jobLossMonths, setJobLossMonths] = useState(3);

  const runScenario = async (scenarioOverride?: string | any) => {
    setLoading(true);
    setError(null);
    try {
      const currentScenario = typeof scenarioOverride === "string" ? scenarioOverride : activeScenario;
      const payload: any = {
        original_profile: originalProfile,
        scenario: currentScenario,
      };

      if (currentScenario === "income_drop") {
        payload.income_drop_percent = incomeDropPercent;
      } else if (currentScenario === "expense_spike") {
        payload.expense_amount = expenseAmount;
      } else if (currentScenario === "new_loan") {
        payload.loan_amount = loanAmount;
        payload.interest_rate = loanRate;
        payload.tenure_months = loanTenure;
      } else if (currentScenario === "job_loss") {
        payload.months = jobLossMonths;
      } else {
        // Fallback for safety
        payload.scenario = "income_drop";
        payload.income_drop_percent = 20;
      }

      const res = await analyzeStress(payload);
      setResult(res);
    } catch (err: any) {
      setError(err.message || "Failed to run scenario");
    } finally {
      setLoading(false);
    }
  };

  const getLabelColor = (label: string) => {
    if (label === "RESILIENT") return "text-emerald-600";
    if (label === "VULNERABLE") return "text-amber-600";
    return "text-red-600";
  };

  React.useEffect(() => {
    // Automatically run the first scenario on mount
    const timer = setTimeout(() => {
      if (!result && !loading && !error) {
        setActiveScenario("income_drop");
        runScenario("income_drop");
      }
    }, 100);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="mb-12">
        <h2 className="text-3xl font-bold tracking-tight mb-2">How resilient are your finances if something changes?</h2>
        <p className="text-slate-500 text-lg font-medium">Select a scenario to stress-test your financial buffers.</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* CONTROLS */}
        <div className="lg:col-span-5 bg-slate-50 p-6 sm:p-8 rounded-3xl border border-slate-100">
          
          <div className="flex flex-col gap-2 mb-8">
            <button
              onClick={() => setActiveScenario("income_drop")}
              className={`flex items-center justify-between p-4 rounded-2xl transition-all ${
                activeScenario === "income_drop" ? "bg-slate-100 text-slate-900" : "hover:bg-slate-50 text-slate-600"
              }`}
            >
              <div className="flex items-center gap-3">
                <TrendingDown className="w-5 h-5" />
                <span className="font-semibold text-lg">{incomeDropPercent}% Income Drop</span>
              </div>
              {activeScenario === "income_drop" && <ChevronRight className="w-5 h-5" />}
            </button>
            
            <button
              onClick={() => setActiveScenario("expense_spike")}
              className={`flex items-center justify-between p-4 rounded-2xl transition-all ${
                activeScenario === "expense_spike" ? "bg-slate-100 text-slate-900" : "hover:bg-slate-50 text-slate-600"
              }`}
            >
              <div className="flex items-center gap-3">
                <ShieldAlert className="w-5 h-5" />
                <span className="font-semibold text-lg">Emergency Expense</span>
              </div>
              {activeScenario === "expense_spike" && <ChevronRight className="w-5 h-5" />}
            </button>

            <button
              onClick={() => setActiveScenario("new_loan")}
              className={`flex items-center justify-between p-4 rounded-2xl transition-all ${
                activeScenario === "new_loan" ? "bg-slate-100 text-slate-900" : "hover:bg-slate-50 text-slate-600"
              }`}
            >
              <div className="flex items-center gap-3">
                <IndianRupee className="w-5 h-5" />
                <span className="font-semibold text-lg">New Large Loan</span>
              </div>
              {activeScenario === "new_loan" && <ChevronRight className="w-5 h-5" />}
            </button>

            <button
              onClick={() => setActiveScenario("job_loss")}
              className={`flex items-center justify-between p-4 rounded-2xl transition-all ${
                activeScenario === "job_loss" ? "bg-slate-100 text-slate-900" : "hover:bg-slate-50 text-slate-600"
              }`}
            >
              <div className="flex items-center gap-3">
                <Briefcase className="w-5 h-5" />
                <span className="font-semibold text-lg">Total Job Loss</span>
              </div>
              {activeScenario === "job_loss" && <ChevronRight className="w-5 h-5" />}
            </button>
          </div>

          <div className="mb-8">
            {activeScenario === "income_drop" && (
              <div className="px-2">
                <div className="flex justify-between items-baseline mb-3">
                  <label className="text-sm font-semibold text-slate-500 uppercase tracking-widest">Income Drop</label>
                  <span className="text-xl font-bold text-slate-900">{incomeDropPercent}%</span>
                </div>
                <input type="range" min="5" max="50" step="5" value={incomeDropPercent} onChange={(e) => setIncomeDropPercent(Number(e.target.value))} className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
              </div>
            )}
            {activeScenario === "expense_spike" && (
              <div className="px-2">
                <div className="flex justify-between items-baseline mb-3">
                  <label className="text-sm font-semibold text-slate-500 uppercase tracking-widest">Emergency Amount</label>
                  <span className="text-xl font-bold text-slate-900">{formatCurrency(expenseAmount)}</span>
                </div>
                <input type="range" min="10000" max="500000" step="10000" value={expenseAmount} onChange={(e) => setExpenseAmount(Number(e.target.value))} className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
              </div>
            )}
            {activeScenario === "new_loan" && (
              <div className="space-y-6 px-2">
                <div>
                  <div className="flex justify-between items-baseline mb-3">
                    <label className="text-sm font-semibold text-slate-500 uppercase tracking-widest">Loan Amount</label>
                    <span className="text-xl font-bold text-slate-900">{formatCurrency(loanAmount)}</span>
                  </div>
                  <input type="range" min="100000" max="5000000" step="100000" value={loanAmount} onChange={(e) => setLoanAmount(Number(e.target.value))} className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest block mb-2">Rate (%)</label>
                    <input type="number" value={loanRate} onChange={e => setLoanRate(Number(e.target.value))} className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl text-lg font-bold" />
                  </div>
                  <div className="flex-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest block mb-2">Tenure (Mo)</label>
                    <input type="number" value={loanTenure} onChange={e => setLoanTenure(Number(e.target.value))} className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl text-lg font-bold" />
                  </div>
                </div>
              </div>
            )}
            {activeScenario === "job_loss" && (
              <div className="px-2">
                <label className="text-sm font-semibold text-slate-500 uppercase tracking-widest block mb-4">Duration without income</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 6].map(m => (
                    <button key={m} onClick={() => setJobLossMonths(m)} className={`flex-1 py-3 text-lg font-bold rounded-xl transition-colors ${jobLossMonths === m ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                      {m} mo
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => runScenario()}
            disabled={loading}
            className="w-full bg-[#1d1d1f] hover:bg-black text-white font-semibold py-4 rounded-2xl transition-colors disabled:opacity-50 text-lg flex items-center justify-center gap-2"
          >
            {loading ? "Running Stress Test..." : "Run Stress Test"}
          </button>
          {error && <div className="mt-4 text-red-600 font-medium">{error}</div>}
        </div>

        {/* RESULTS */}
        <div className="lg:col-span-7 flex flex-col justify-center lg:pl-4">
          {!result ? (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-slate-400 bg-slate-50 rounded-3xl border border-slate-100 p-8">
              <Activity className="w-16 h-16 mb-4 opacity-20" />
              <p className="text-lg font-medium">Run a scenario to see the impact.</p>
            </div>
          ) : (
            <div>
              <div className="mb-12">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">Resilience Verdict</span>
                <div className={`text-5xl sm:text-7xl font-bold tracking-tighter ${getLabelColor(result.resilience_label)}`}>
                  {result.resilience_label}
                </div>
                <div className="mt-4 text-xl font-medium text-slate-600">
                  Resilience Score: <span className="font-bold text-slate-900">{result.resilience_score}</span>/100
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-12 mb-16">
                <div>
                  <span className="text-sm font-bold text-slate-500 uppercase tracking-widest block mb-4">Health Score Impact</span>
                  <div className="flex items-center gap-4">
                    <span className="text-4xl font-bold text-slate-400">{result.baseline.health_score}</span>
                    <ArrowRight className="w-6 h-6 text-slate-300" />
                    <span className={`text-4xl font-bold ${result.score_change < 0 ? 'text-red-600' : 'text-slate-900'}`}>
                      {result.stressed.health_score}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-sm font-bold text-slate-500 uppercase tracking-widest block mb-4">Cash Flow Impact</span>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-4">
                      <span className="text-3xl font-bold text-slate-400">{formatCurrency(result.baseline.disposable_income)}</span>
                      <ArrowRight className="w-6 h-6 text-slate-300" />
                      <span className={`text-3xl font-bold ${result.stressed.disposable_income < 0 ? 'text-red-600' : 'text-slate-900'}`}>
                        {formatCurrency(result.stressed.disposable_income)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {result.survival_months !== null && (
                <div className="mb-12">
                  <span className="text-sm font-bold text-slate-500 uppercase tracking-widest block mb-2">Emergency Buffer</span>
                  <p className="text-2xl font-medium text-slate-800 leading-snug">
                    {result.survival_months > 900 ? "Your buffer covers your essential expenses indefinitely in this scenario." : 
                     result.survival_months <= 0 ? <span className="text-red-600 font-bold">Your savings would be completely exhausted.</span> :
                     `Your current buffer covers approximately ${result.survival_months.toFixed(1)} months.`}
                  </p>
                </div>
              )}

              <div className="space-y-10 border-t border-black/10 pt-10">
                <div>
                  <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest block mb-6">Scenario Breakdown</h4>
                  <ul className="space-y-4">
                    {result.explanations.map((ex: string, i: number) => (
                      <li key={i} className="flex gap-4 text-lg text-slate-700 font-medium">
                        <span className="text-slate-300 font-bold mt-1">—</span>
                        {ex}
                      </li>
                    ))}
                  </ul>
                </div>

                {result.recommendations.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest block mb-6">How to recover</h4>
                    <ul className="space-y-4">
                      {result.recommendations.map((rec: string, i: number) => (
                        <li key={i} className="flex gap-4 text-lg text-slate-700 font-medium">
                          <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
