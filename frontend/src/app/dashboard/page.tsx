"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";
import { ArrowLeft, CheckCircle2, AlertTriangle, RefreshCw, Loader2, Sparkles, Activity } from "lucide-react";
import { fetchAIExplanation } from "@/lib/api";
import { LoanSimulator } from "@/features/dashboard/LoanSimulator";
import { StressLab } from "@/features/dashboard/StressLab";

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

  const { health_score, risk_score, risk_category, overall_recommendation, factors, disposable_income } = decision;

  const rawAssessmentData = sessionStorage.getItem("finsight_decision_input");
  let totalIncome = 0;
  if (disposable_income.ratio !== 0) {
      totalIncome = disposable_income.value / disposable_income.ratio;
  } else if (decision.dti.value > 0) {
      totalIncome = 0; 
  }
  const existingEmi = decision.emi_burden.value * totalIncome;
  const totalExpenses = totalIncome - disposable_income.value - existingEmi;

  return (
    <div className="min-h-screen bg-white text-[#1d1d1f] font-sans pb-32">
      {/* Top Header */}
      <div className="bg-white/80 backdrop-blur-xl border-b border-black/5 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <button onClick={handleStartNewAssessment} className="text-[#1d1d1f]/60 hover:text-[#1d1d1f] transition-colors flex items-center gap-2 font-medium text-[14px]">
            <ArrowLeft className="w-4 h-4" /> Start New Assessment
          </button>
          <div className="font-semibold text-[17px] text-[#1d1d1f] tracking-tight">FinSight</div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        
        {/* HERO SECTION */}
        <div className="flex flex-col md:flex-row md:items-start gap-12 md:gap-16 mb-14">
          <div className="shrink-0 flex flex-col items-start">
            <span className="text-[13px] font-semibold uppercase tracking-widest text-slate-400 mb-2 block">FinSight Health Score</span>
            <div className={`text-8xl sm:text-[140px] leading-none font-bold tracking-tighter ${health_score >= 80 ? 'text-emerald-600' : health_score >= 60 ? 'text-blue-600' : 'text-red-600'}`}>
              {health_score}
            </div>
            <div className="mt-4 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-widest">
              {risk_category}
            </div>
          </div>
          <div className="flex flex-col justify-center pt-2 sm:pt-6">
            <h1 className="text-3xl sm:text-4xl font-bold mb-4 tracking-tight leading-tight">{overall_recommendation.status}</h1>
            <p className="text-[#1d1d1f]/70 text-lg sm:text-xl leading-relaxed font-medium max-w-2xl">{overall_recommendation.message}</p>
          </div>
        </div>

        {/* FINANCIAL SNAPSHOT - Editorial layout instead of cards */}
        <div className="border-t border-b border-black/10 py-10 sm:py-16 mb-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-y-12 gap-x-8">
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-3">Monthly Income</span>
              <span className="text-3xl font-bold tracking-tight">{formatCurrency(totalIncome)}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-3">Fixed Expenses</span>
              <span className="text-3xl font-bold tracking-tight text-slate-600">{formatCurrency(totalExpenses)}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-3">Existing EMI</span>
              <span className="text-3xl font-bold tracking-tight text-amber-600">{formatCurrency(existingEmi)}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-3">Disposable Cash</span>
              <span className={`text-3xl font-bold tracking-tight ${disposable_income.value > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {formatCurrency(disposable_income.value)}
              </span>
            </div>
            
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-3">Savings Rate</span>
              <span className="text-2xl font-semibold tracking-tight text-slate-700">{(decision.savings_rate.value * 100).toFixed(1)}%</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-3">Debt Burden (DTI)</span>
              <span className="text-2xl font-semibold tracking-tight text-slate-700">{(decision.dti.value * 100).toFixed(1)}%</span>
            </div>
            <div className="flex flex-col md:col-span-2">
              <span className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-3">Emergency Runway</span>
              <span className="text-2xl font-semibold tracking-tight text-slate-700">{decision.emergency_fund.coverage_months.toFixed(1)} months of coverage</span>
            </div>
          </div>
        </div>

        {/* HEALTH FACTORS - Analytical Rows */}
        <div className="mb-14">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-2">What's driving your score?</h2>
              <p className="text-slate-500 text-lg font-medium">A breakdown of the core financial metrics affecting your health.</p>
            </div>
          </div>
          
          <div className="flex flex-col divide-y divide-black/5 border-t border-black/5">
            {factors.map((factor: any) => (
              <div key={factor.name} className="py-8 grid sm:grid-cols-12 gap-6 sm:gap-12 items-start">
                <div className="sm:col-span-3 flex items-center gap-3">
                  <div className={`p-1.5 rounded-full ${factor.impact === 'positive' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                    {factor.impact === 'positive' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                  </div>
                  <h3 className="font-semibold text-lg">{factor.name}</h3>
                </div>
                
                <div className="sm:col-span-3 flex flex-col">
                  <span className="text-2xl font-bold tracking-tight mb-1">{factor.value}</span>
                  <span className="text-sm font-bold uppercase tracking-widest text-slate-400">{factor.status}</span>
                </div>

                <div className="sm:col-span-6 flex flex-col justify-center">
                  <p className="text-slate-600 font-medium text-lg leading-relaxed">{factor.explanation}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI EXPLANATION - Minimal Report Style */}
        <div className="mb-14">
          <div className="flex items-center gap-3 mb-8">
            <Sparkles className="w-6 h-6 text-blue-600" />
            <h2 className="text-3xl font-bold tracking-tight">AI Insights</h2>
          </div>
          
          {isAiLoading ? (
            <div className="flex items-center gap-3 text-slate-500 py-10">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="font-medium">Analyzing your profile...</span>
            </div>
          ) : aiError && !aiExplanation ? (
            <div className="flex items-center gap-3 text-red-600 py-10">
              <AlertTriangle className="w-5 h-5" />
              <span className="font-medium">AI analysis temporarily unavailable.</span>
              <button onClick={() => loadAiExplanation(decision)} className="text-blue-600 text-sm font-semibold underline underline-offset-4 ml-2">Try Again</button>
            </div>
          ) : (
            <div className="max-w-4xl">
              <p className="text-2xl text-[#1d1d1f] font-medium leading-normal mb-12">
                {aiExplanation.summary}
              </p>
              
              <div className="grid sm:grid-cols-2 gap-12 mb-12">
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-widest text-emerald-600 mb-6 flex items-center gap-2">
                    Strengths
                  </h4>
                  <ul className="space-y-4">
                    {aiExplanation.strengths.map((s: string, i: number) => (
                      <li key={i} className="text-slate-700 text-lg font-medium leading-relaxed flex gap-3">
                        <span className="text-emerald-400 mt-1">•</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-widest text-red-600 mb-6 flex items-center gap-2">
                    Areas of Focus
                  </h4>
                  <ul className="space-y-4">
                    {aiExplanation.risks.map((s: string, i: number) => (
                      <li key={i} className="text-slate-700 text-lg font-medium leading-relaxed flex gap-3">
                        <span className="text-red-400 mt-1">•</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-6">Action Plan</h4>
                <ol className="space-y-4">
                  {aiExplanation.action_items.map((s: string, i: number) => (
                    <li key={i} className="text-slate-700 text-lg font-medium leading-relaxed flex gap-4">
                      <span className="text-slate-300 font-bold">{i + 1}.</span>{s}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>

        {/* STRESS LAB */}
        {rawAssessmentData && (
          <div className="mb-14">
            <StressLab originalProfile={JSON.parse(rawAssessmentData)} />
          </div>
        )}

        {/* LOAN SIMULATOR */}
        <div className="mb-12">
          <LoanSimulator 
            totalIncome={totalIncome} 
            totalExpenses={totalExpenses} 
            existingEmi={existingEmi} 
          />
        </div>
        
        {/* DISCLAIMER */}
        <div className="text-center pt-12 pb-10">
          <p className="text-xs text-slate-400 max-w-2xl mx-auto leading-relaxed">
            FinSight is an AI-assisted financial decision-support prototype. Results are based on user-provided information and FinSight's own analytical framework. They are not a credit approval, lending decision, or regulated financial advice.
          </p>
        </div>

      </div>
    </div>
  );
}
