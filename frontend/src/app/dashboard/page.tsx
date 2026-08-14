"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";
import { ArrowLeft, CheckCircle2, AlertTriangle, XCircle, RefreshCw, Loader2, Info, Sparkles } from "lucide-react";
import { fetchAIExplanation } from "@/lib/api";
import { LoanSimulator } from "@/features/dashboard/LoanSimulator";
import { StressLab } from "@/features/dashboard/StressLab";
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from "recharts";

export default function DashboardPage() {
  const [decision, setDecision] = useState<any>(null);
  const [aiExplanation, setAiExplanation] = useState<any>(null);
  const [isAiLoading, setIsAiLoading] = useState(true);
  const [aiError, setAiError] = useState(false);

  useEffect(() => {
    try {
      const data = sessionStorage.getItem("finsight_decision");
      if (data) {
        const parsedDecision = JSON.parse(data);
        if (parsedDecision && typeof parsedDecision === 'object' && 'health_score' in parsedDecision) {
          setDecision(parsedDecision);
          loadAiExplanation(parsedDecision);
        } else {
          sessionStorage.removeItem("finsight_decision");
        }
      }
    } catch (e) {
      console.error("Failed to parse session storage", e);
      sessionStorage.removeItem("finsight_decision");
    }
  }, []);

  const handleStartNewAssessment = () => {
    sessionStorage.removeItem("finsight_decision");
    window.location.href = "/assessment";
  };

  const loadAiExplanation = async (decisionData: any) => {
    setIsAiLoading(true);
    setAiError(false);
    try {
      const explanation = await fetchAIExplanation(decisionData);
      setAiExplanation(explanation);
    } catch (error) {
      console.error(error);
      setAiError(true);
    } finally {
      setIsAiLoading(false);
    }
  };

  if (!decision) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 bg-slate-50">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">No Assessment Found</h2>
        <p className="text-slate-600 mb-8">Please complete your financial assessment to view your dashboard.</p>
        <Link href="/assessment" className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors">
          Start Assessment
        </Link>
      </div>
    );
  }

  const { health_score, risk_score, risk_category, overall_recommendation, factors, loan_affordability, borrowing_capacity, disposable_income } = decision;

  // Chart 1 Data (Income vs Expenses)
  // Retrieve total income and total expenses using the existing EMI and disposable income relationships
  // totalIncome = existing_emi / (dti value) (if dti > 0)
  // But wait, the exact values aren't in decision natively, only ratios. 
  // Let's get the exact assessment values from sessionStorage if available.
  const rawAssessmentData = sessionStorage.getItem("finsight_decision_input");
  // We didn't store input, let's reverse engineer from disposable income and ratio if we can, 
  // OR we just use the disposable_income.value / disposable_income.ratio
  let totalIncome = 0;
  if (disposable_income.ratio !== 0) {
      totalIncome = disposable_income.value / disposable_income.ratio;
  } else if (decision.dti.value > 0) {
      // we don't have total income direct access if both ratios are 0.
      totalIncome = 0; 
  }
  // Let's assume totalIncome is derived or 0. Since we don't have total expenses natively in the payload, we can calculate it:
  // totalExpenses = totalIncome - disposable_income.value - decision.emi_burden.value * totalIncome
  const existingEmi = decision.emi_burden.value * totalIncome;
  const totalExpenses = totalIncome - disposable_income.value - existingEmi;

  const incomeVsExpensesData = [
    { name: 'Expenses', value: Math.max(0, totalExpenses), color: '#ef4444' }, // red
    { name: 'Existing EMI', value: Math.max(0, existingEmi), color: '#f59e0b' }, // amber
    { name: 'Disposable', value: Math.max(0, disposable_income.value), color: '#10b981' } // emerald
  ];

  // Chart 2 Data (EMI Burden)
  const emiBurdenData = [
    {
      name: "Current",
      "Existing EMI": existingEmi,
      "Proposed EMI": 0,
      "Disposable": disposable_income.value,
    },
  ];
  
  if (loan_affordability.status !== "not_applicable") {
    emiBurdenData.push({
      name: "With Loan",
      "Existing EMI": existingEmi,
      "Proposed EMI": loan_affordability.proposed_emi,
      "Disposable": loan_affordability.post_loan_disposable_income,
    });
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      {/* Top Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button onClick={handleStartNewAssessment} className="text-slate-500 hover:text-blue-600 transition-colors flex items-center gap-2 font-medium">
              <ArrowLeft className="w-5 h-5" /> Start New Assessment
            </button>
          </div>
          <div className="font-bold text-xl text-slate-900 tracking-tight">FinSight</div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* HERO SECTION */}
        <div className="bg-slate-900 rounded-3xl p-8 sm:p-12 text-white shadow-xl mb-10 overflow-hidden relative">
          <div className="relative z-10 grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <p className="text-blue-400 font-semibold tracking-wider uppercase text-sm mb-2">FinSight Financial Health</p>
              <h1 className="text-4xl sm:text-5xl font-extrabold mb-4 leading-tight">{overall_recommendation.status}</h1>
              <p className="text-slate-300 text-lg leading-relaxed">{overall_recommendation.message}</p>
            </div>
            <div className="flex justify-center lg:justify-end">
              <div className="bg-slate-800 rounded-full w-48 h-48 sm:w-64 sm:h-64 flex flex-col items-center justify-center border-8 border-slate-700 shadow-2xl relative">
                <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                  <circle cx="50%" cy="50%" r="46%" fill="transparent" stroke="#334155" strokeWidth="8%" />
                  <circle cx="50%" cy="50%" r="46%" fill="transparent" stroke={health_score >= 80 ? '#10b981' : health_score >= 60 ? '#3b82f6' : '#ef4444'} strokeWidth="8%" strokeDasharray={`${health_score * 2.89} 300`} strokeLinecap="round" className="transition-all duration-1000 ease-out" />
                </svg>
                <span className="text-6xl sm:text-7xl font-extrabold z-10">{health_score}</span>
                <span className="text-slate-400 text-sm mt-1 z-10 uppercase tracking-wider font-semibold">{risk_category}</span>
              </div>
            </div>
          </div>
        </div>

        {/* FINANCIAL SNAPSHOT & CHARTS */}
        <div className="grid lg:grid-cols-3 gap-8 mb-10">
          <div className="lg:col-span-2 space-y-8">
            <h2 className="text-2xl font-bold text-slate-900">Financial Snapshot</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Monthly Income</p>
                <p className="text-xl font-bold text-slate-900">{formatCurrency(totalIncome)}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Total Expenses</p>
                <p className="text-xl font-bold text-slate-900">{formatCurrency(totalExpenses)}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Existing EMI</p>
                <p className="text-xl font-bold text-slate-900">{formatCurrency(existingEmi)}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Disposable Cash</p>
                <p className={`text-xl font-bold ${disposable_income.value > 0 ? 'text-emerald-600' : 'text-red-600'}`}>{formatCurrency(disposable_income.value)}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Savings Rate</p>
                <p className="text-xl font-bold text-slate-900">{(decision.savings_rate.value * 100).toFixed(1)}%</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Emergency Fund</p>
                <p className="text-xl font-bold text-slate-900">{decision.emergency_fund.coverage_months.toFixed(1)} mo</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-6 text-center">Income Distribution</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={incomeVsExpensesData} innerRadius={50} outerRadius={80} paddingAngle={2} dataKey="value">
                    {incomeVsExpensesData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip formatter={(val: any) => formatCurrency(val as number)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-4 text-xs font-medium text-slate-600 mt-2">
              <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-500"></div> Expenses</span>
              <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-amber-500"></div> EMI</span>
              <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Disposable</span>
            </div>
          </div>
        </div>

        {/* EMI BURDEN CHART & AI EXPLANATION */}
        <div className="grid lg:grid-cols-2 gap-8 mb-10">
          
          {/* AI EXPLANATION CARD */}
          <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-6 sm:p-8 rounded-3xl border border-indigo-100 shadow-sm flex flex-col h-full">
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="w-6 h-6 text-indigo-600" />
              <h2 className="text-2xl font-bold text-indigo-950">FinSight AI Explanation</h2>
            </div>
            
            {isAiLoading ? (
              <div className="flex flex-col items-center justify-center py-12 flex-1">
                <Loader2 className="w-10 h-10 animate-spin text-indigo-400 mb-4" />
                <p className="text-indigo-800 font-medium">Generating your personalized insights...</p>
              </div>
            ) : aiError && !aiExplanation ? (
              <div className="flex flex-col items-center justify-center py-12 text-center flex-1">
                <AlertTriangle className="w-10 h-10 text-red-400 mb-4" />
                <p className="text-slate-700 font-medium mb-4">AI explanation is temporarily unavailable.</p>
                <button onClick={() => loadAiExplanation(decision)} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
                  <RefreshCw className="w-4 h-4" /> Try Again
                </button>
              </div>
            ) : (
              <div className="space-y-6 flex-1">
                <p className="text-slate-800 text-lg leading-relaxed font-medium bg-white p-4 rounded-xl shadow-sm">
                  {aiExplanation.summary}
                </p>
                
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="bg-white/60 p-4 rounded-xl border border-indigo-50">
                    <h4 className="font-bold text-indigo-900 mb-2 flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Strengths</h4>
                    <ul className="text-sm space-y-1 text-slate-700 list-disc pl-4">
                      {aiExplanation.strengths.map((s: string, i: number) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                  <div className="bg-white/60 p-4 rounded-xl border border-indigo-50">
                    <h4 className="font-bold text-indigo-900 mb-2 flex items-center gap-1.5"><AlertTriangle className="w-4 h-4 text-amber-500" /> Areas to watch</h4>
                    <ul className="text-sm space-y-1 text-slate-700 list-disc pl-4">
                      {aiExplanation.risks.map((s: string, i: number) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                </div>

                <div className="bg-white/60 p-4 rounded-xl border border-indigo-50">
                  <h4 className="font-bold text-indigo-900 mb-2">Suggested next steps</h4>
                  <ul className="text-sm space-y-1.5 text-slate-700 list-decimal pl-4">
                    {aiExplanation.action_items.map((s: string, i: number) => <li key={i}>{s}</li>)}
                  </ul>
                </div>

                {aiExplanation.loan_explanation && (
                  <div className="bg-indigo-100/50 p-4 rounded-xl border border-indigo-200">
                    <h4 className="font-bold text-indigo-900 mb-1">Loan Impact</h4>
                    <p className="text-sm text-indigo-950">{aiExplanation.loan_explanation}</p>
                  </div>
                )}

                <p className="text-xs text-indigo-400 font-medium italic mt-4 border-t border-indigo-100 pt-4">
                  {aiExplanation.disclaimer}
                </p>
              </div>
            )}
          </div>

          {/* EMI BURDEN CHART */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">EMI Burden Analysis</h2>
            <div className="flex-1 min-h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={emiBurdenData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontWeight: 600}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} tickFormatter={(value) => `₹${value/1000}k`} />
                  <RechartsTooltip cursor={{fill: '#f8fafc'}} formatter={(val: any) => formatCurrency(val as number)} />
                  <Legend wrapperStyle={{paddingTop: '20px'}} />
                  <Bar dataKey="Existing EMI" stackId="a" fill="#f59e0b" radius={[0, 0, 4, 4]} maxBarSize={60} />
                  <Bar dataKey="Proposed EMI" stackId="a" fill="#ef4444" maxBarSize={60} />
                  <Bar dataKey="Disposable" stackId="a" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={60} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-slate-500 text-center mt-4">Shows your cash flow before and after any proposed loan.</p>
          </div>
          
        </div>

        {/* HEALTH FACTORS */}
        <div className="mb-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">What's driving your score?</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {factors.map((factor: any) => (
              <div key={factor.name} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-start gap-4">
                <div className={`p-3 rounded-full shrink-0 ${factor.impact === 'positive' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                  {factor.impact === 'positive' ? <CheckCircle2 className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <h3 className="font-bold text-slate-900">{factor.name}</h3>
                    <span className="text-sm font-bold text-slate-500">{factor.score}/100</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 mb-3">
                    <div className={`h-1.5 rounded-full ${factor.impact === 'positive' ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ width: `${factor.score}%` }}></div>
                  </div>
                  <div className="flex justify-between items-baseline mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{factor.status}</span>
                    <span className="font-semibold text-slate-700">{factor.value}</span>
                  </div>
                  <p className="text-sm text-slate-600">{factor.explanation}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* STRESS LAB */}
        {rawAssessmentData && (
          <StressLab originalProfile={JSON.parse(rawAssessmentData)} />
        )}

        {/* LOAN SIMULATOR */}
        <LoanSimulator 
          totalIncome={totalIncome} 
          totalExpenses={totalExpenses} 
          existingEmi={existingEmi} 
        />
        
        {/* DISCLAIMER */}
        <div className="mt-16 text-center border-t border-slate-200 pt-8 pb-4">
          <p className="text-xs text-slate-500 max-w-3xl mx-auto leading-relaxed">
            FinSight is an AI-assisted financial decision-support prototype. Results are based on user-provided information and FinSight's own analytical framework. They are not a credit approval, lending decision, or regulated financial advice.
          </p>
        </div>

      </div>
    </div>
  );
}
