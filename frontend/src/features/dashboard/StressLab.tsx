"use client";

import React, { useState } from "react";
import { analyzeStress } from "@/lib/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid, ReferenceLine } from "recharts";
import { formatCurrency } from "@/lib/utils";
import { Activity, ShieldAlert, TrendingDown, Briefcase, IndianRupee, AlertTriangle, ShieldCheck, Zap } from "lucide-react";

interface StressLabProps {
  originalProfile: any;
}

export function StressLab({ originalProfile }: StressLabProps) {
  const [activeScenario, setActiveScenario] = useState("income_drop");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Scenario specific states
  const [expenseAmount, setExpenseAmount] = useState(50000);
  const [loanAmount, setLoanAmount] = useState(500000);
  const [loanRate, setLoanRate] = useState(12.0);
  const [loanTenure, setLoanTenure] = useState(48);
  const [jobLossMonths, setJobLossMonths] = useState(3);

  const runScenario = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const payload: any = {
        original_profile: originalProfile,
        scenario: activeScenario,
      };

      if (activeScenario === "income_drop") {
        payload.income_drop_percent = 20;
      } else if (activeScenario === "expense_spike") {
        payload.expense_amount = expenseAmount;
      } else if (activeScenario === "new_loan") {
        payload.loan_amount = loanAmount;
        payload.interest_rate = loanRate;
        payload.tenure_months = loanTenure;
      } else if (activeScenario === "job_loss") {
        payload.months = jobLossMonths;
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
    if (label === "RESILIENT") return "text-emerald-600 bg-emerald-50 border-emerald-200";
    if (label === "VULNERABLE") return "text-amber-600 bg-amber-50 border-amber-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  const getLabelIcon = (label: string) => {
    if (label === "RESILIENT") return <ShieldCheck className="w-5 h-5 text-emerald-600" />;
    if (label === "VULNERABLE") return <AlertTriangle className="w-5 h-5 text-amber-600" />;
    return <Zap className="w-5 h-5 text-red-600" />;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mt-8">
      <div className="border-b border-slate-100 bg-slate-50 p-6">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Activity className="w-6 h-6 text-indigo-600" />
          Financial Stress Lab
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          See how resilient your finances are when circumstances change.
        </p>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 border-r border-slate-100 pr-0 lg:pr-6">
            <h3 className="text-sm font-semibold text-slate-700 mb-4 uppercase tracking-wider">Select Scenario</h3>
            <div className="space-y-2">
              <button
                onClick={() => setActiveScenario("income_drop")}
                className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors border ${
                  activeScenario === "income_drop" ? "bg-indigo-50 border-indigo-200 text-indigo-700" : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <TrendingDown className="w-5 h-5" />
                <div className="font-medium">Income Drop</div>
              </button>
              
              <button
                onClick={() => setActiveScenario("expense_spike")}
                className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors border ${
                  activeScenario === "expense_spike" ? "bg-indigo-50 border-indigo-200 text-indigo-700" : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <ShieldAlert className="w-5 h-5" />
                <div className="font-medium">Emergency Expense</div>
              </button>

              <button
                onClick={() => setActiveScenario("new_loan")}
                className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors border ${
                  activeScenario === "new_loan" ? "bg-indigo-50 border-indigo-200 text-indigo-700" : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <IndianRupee className="w-5 h-5" />
                <div className="font-medium">New Large Loan</div>
              </button>

              <button
                onClick={() => setActiveScenario("job_loss")}
                className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors border ${
                  activeScenario === "job_loss" ? "bg-indigo-50 border-indigo-200 text-indigo-700" : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Briefcase className="w-5 h-5" />
                <div className="font-medium">Job Loss</div>
              </button>
            </div>

            <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-100">
              {activeScenario === "income_drop" && (
                <div>
                  <h4 className="text-sm font-medium text-slate-700 mb-2">Preset Parameters</h4>
                  <p className="text-sm text-slate-600">Simulates a sudden 20% drop in all sources of income.</p>
                </div>
              )}
              {activeScenario === "expense_spike" && (
                <div>
                  <h4 className="text-sm font-medium text-slate-700 mb-2">Emergency Amount</h4>
                  <input
                    type="range"
                    min="10000"
                    max="200000"
                    step="10000"
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="mt-2 text-indigo-700 font-semibold">{formatCurrency(expenseAmount)}</div>
                </div>
              )}
              {activeScenario === "new_loan" && (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1 block">Loan Amount</label>
                    <input type="number" value={loanAmount} onChange={e => setLoanAmount(Number(e.target.value))} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
                  </div>
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <label className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1 block">Rate (%)</label>
                      <input type="number" value={loanRate} onChange={e => setLoanRate(Number(e.target.value))} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
                    </div>
                    <div className="flex-1">
                      <label className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1 block">Tenure (Mo)</label>
                      <input type="number" value={loanTenure} onChange={e => setLoanTenure(Number(e.target.value))} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
                    </div>
                  </div>
                </div>
              )}
              {activeScenario === "job_loss" && (
                <div>
                  <h4 className="text-sm font-medium text-slate-700 mb-2">Duration</h4>
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 2, 3, 6].map(m => (
                      <button key={m} onClick={() => setJobLossMonths(m)} className={`py-1 text-sm rounded ${jobLossMonths === m ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-100'}`}>
                        {m}m
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={runScenario}
                disabled={loading}
                className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
              >
                {loading ? "Running..." : "Run Stress Test"}
              </button>
              {error && <div className="mt-2 text-sm text-red-600 font-medium">{error}</div>}
            </div>
          </div>

          <div className="lg:col-span-2">
            {!result ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 p-12 text-center bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                <Activity className="w-12 h-12 mb-3 text-slate-300" />
                <p>Select a scenario and click "Run Stress Test" to see how your financial profile responds.</p>
              </div>
            ) : (
              <div className="space-y-6">
                
                <div className={`p-4 rounded-xl border flex items-center justify-between ${getLabelColor(result.resilience_label)}`}>
                  <div className="flex items-center gap-3">
                    {getLabelIcon(result.resilience_label)}
                    <div>
                      <h3 className="font-bold uppercase tracking-wider text-sm">Resilience Label</h3>
                      <div className="text-xl font-extrabold">{result.resilience_label}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm uppercase tracking-wider font-semibold opacity-80">Resilience Score</div>
                    <div className="text-3xl font-black">{result.resilience_score} <span className="text-lg font-medium opacity-60">/ 100</span></div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border border-slate-200 rounded-xl">
                    <h4 className="text-sm font-semibold text-slate-600 mb-4 text-center">Health Score</h4>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={[
                          { name: 'Before', score: result.baseline.health_score, fill: '#6366f1' },
                          { name: 'After', score: result.stressed.health_score, fill: result.stressed.health_score < 50 ? '#ef4444' : '#f59e0b' }
                        ]}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis dataKey="name" />
                          <YAxis domain={[0, 100]} />
                          <Tooltip />
                          <Bar dataKey="score" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="text-center mt-2 font-medium">
                      {result.baseline.health_score} → {result.stressed.health_score}
                      <span className={`ml-2 text-sm ${result.score_change < 0 ? 'text-red-600' : 'text-slate-500'}`}>({result.score_change})</span>
                    </div>
                  </div>

                  <div className="p-4 border border-slate-200 rounded-xl">
                    <h4 className="text-sm font-semibold text-slate-600 mb-4 text-center">Disposable Income</h4>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={[
                          { name: 'Before', value: result.baseline.disposable_income, fill: '#10b981' },
                          { name: 'After', value: result.stressed.disposable_income, fill: result.stressed.disposable_income < 0 ? '#ef4444' : '#f59e0b' }
                        ]}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <ReferenceLine y={0} stroke="#000" />
                          <XAxis dataKey="name" />
                          <YAxis tickFormatter={(val) => `₹${val/1000}k`} />
                          <Tooltip formatter={(value: any) => formatCurrency(value)} />
                          <Bar dataKey="value" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="text-center mt-2 font-medium">
                      {formatCurrency(result.baseline.disposable_income)} → {formatCurrency(result.stressed.disposable_income)}
                      {result.cashflow_drop_pct > 0 && (
                        <div className="text-sm text-slate-500 mt-1">
                          Cash Flow Impact: -{result.cashflow_drop_pct.toFixed(1)}%
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                {result.survival_months !== null && (
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                    <div className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-1">Survival Buffer</div>
                    <p className="text-slate-700 font-medium">
                      {result.survival_months > 900 ? "Your buffer covers your essential expenses indefinitely in this scenario." : 
                       result.survival_months <= 0 ? "Your savings would be completely exhausted." :
                       `Your current buffer covers approximately ${result.survival_months.toFixed(1)} months.`}
                    </p>
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-slate-800 mb-2">Explainable Insights</h4>
                    <ul className="space-y-2">
                      {result.explanations.map((ex: string, i: number) => (
                        <li key={i} className="flex gap-2 text-sm text-slate-700">
                          <span className="text-indigo-600 mt-0.5">•</span>
                          {ex}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {result.recommendations.length > 0 && (
                    <div className="pt-4 border-t border-slate-100">
                      <h4 className="font-semibold text-slate-800 mb-2">Recovery Recommendations</h4>
                      <ul className="space-y-2">
                        {result.recommendations.map((rec: string, i: number) => (
                          <li key={i} className="flex gap-2 text-sm text-slate-700">
                            <span className="text-emerald-600 mt-0.5">✓</span>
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
    </div>
  );
}
