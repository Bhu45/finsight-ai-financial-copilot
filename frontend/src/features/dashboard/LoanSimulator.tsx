"use client";

import React, { useState, useEffect } from "react";
import { formatCurrency } from "@/lib/utils";
import { CheckCircle2, AlertTriangle, XCircle, Info } from "lucide-react";

interface LoanSimulatorProps {
  totalIncome: number;
  totalExpenses: number;
  existingEmi: number;
}

export function LoanSimulator({ totalIncome, totalExpenses, existingEmi }: LoanSimulatorProps) {
  // Derive comfortable capacity for presets
  const maxComfortableEmi = totalIncome * 0.25;
  const availableEmi = Math.max(0, maxComfortableEmi - existingEmi);
  
  const baseRate = 12.0; // 12% default

  // Calculate presets based on income capacity
  // Aggressive: EMI takes up to 40% of total income (if possible) minus existing
  // Balanced: EMI takes up to 30% of total income minus existing
  // Conservative: EMI takes up to 20% of total income minus existing
  const calcAmount = (emiTarget: number, rate: number, tenure: number) => {
    if (emiTarget <= 0) return 0;
    const r = rate / 12 / 100;
    return emiTarget * ( (Math.pow(1+r, tenure) - 1) / (r * Math.pow(1+r, tenure)) );
  };

  const conservativeAmount = Math.round(calcAmount(Math.max(0, totalIncome * 0.20 - existingEmi), baseRate, 36) / 10000) * 10000;
  const balancedAmount = Math.round(calcAmount(Math.max(0, totalIncome * 0.30 - existingEmi), baseRate, 48) / 10000) * 10000;
  const aggressiveAmount = Math.round(calcAmount(Math.max(0, totalIncome * 0.40 - existingEmi), baseRate, 60) / 10000) * 10000;

  const [amount, setAmount] = useState<number>(balancedAmount || 100000);
  const [rate, setRate] = useState<number>(baseRate);
  const [tenure, setTenure] = useState<number>(48);

  const [results, setResults] = useState({
    emi: 0,
    totalInterest: 0,
    totalRepayment: 0,
    combinedEmi: 0,
    emiBurden: 0,
    postLoanDisposable: 0,
    status: "",
    reason: ""
  });

  useEffect(() => {
    // Exact same formula as backend
    const p = amount || 0;
    const r = (rate || 0) / 12 / 100;
    const n = tenure || 1;
    
    let emi = 0;
    if (r > 0 && n > 0) {
      emi = (p * r * Math.pow(1+r, n)) / (Math.pow(1+r, n) - 1);
    } else if (n > 0) {
      emi = p / n;
    }

    const totalRepayment = emi * n;
    const totalInterest = Math.max(0, totalRepayment - p);
    
    const combinedEmi = existingEmi + emi;
    const emiBurden = totalIncome > 0 ? combinedEmi / totalIncome : 1.0;
    const postLoanDisposable = totalIncome - totalExpenses - combinedEmi;
    
    let status = "";
    let reason = "";
    if (emiBurden > 0.45 || postLoanDisposable <= 0) {
      status = "not_recommended";
      reason = "The proposed loan creates a high debt burden or leaves insufficient disposable income.";
    } else if (emiBurden > 0.35 && emiBurden <= 0.45) {
      status = "stretched";
      reason = "The proposed loan will stretch your monthly budget considerably.";
    } else if (emiBurden > 0.25 && emiBurden <= 0.35 && postLoanDisposable > 0) {
      status = "manageable_with_caution";
      reason = "The loan is manageable, but carefully monitor your monthly spending.";
    } else if (emiBurden <= 0.25 && postLoanDisposable > 0) {
      status = "comfortably_affordable";
      reason = "The proposed loan fits comfortably within your monthly budget.";
    } else {
      status = "stretched";
      reason = "The loan leaves a very tight budget margin.";
    }

    setResults({
      emi,
      totalInterest,
      totalRepayment,
      combinedEmi,
      emiBurden,
      postLoanDisposable,
      status,
      reason
    });
  }, [amount, rate, tenure, totalIncome, totalExpenses, existingEmi]);

  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
      <h2 className="text-xl font-bold text-slate-900 mb-2 flex items-center gap-2">
        <Info className="w-5 h-5 text-blue-600" /> Loan What-If Simulator
      </h2>
      <p className="text-sm text-slate-500 mb-6">This is an educational prototype estimate, not a lending decision.</p>
      
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
        <button onClick={() => { setAmount(conservativeAmount || 50000); setTenure(36); setRate(baseRate); }} className="px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-sm font-medium hover:bg-emerald-100 transition-colors whitespace-nowrap">
          Conservative Scenario
        </button>
        <button onClick={() => { setAmount(balancedAmount || 150000); setTenure(48); setRate(baseRate); }} className="px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-sm font-medium hover:bg-blue-100 transition-colors whitespace-nowrap">
          Balanced Scenario
        </button>
        <button onClick={() => { setAmount(aggressiveAmount || 300000); setTenure(60); setRate(baseRate); }} className="px-4 py-2 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-sm font-medium hover:bg-amber-100 transition-colors whitespace-nowrap">
          Aggressive Scenario
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-semibold text-slate-700">Loan Amount</label>
              <span className="font-bold text-slate-900">{formatCurrency(amount)}</span>
            </div>
            <input type="range" min="10000" max="5000000" step="10000" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
          </div>
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-semibold text-slate-700">Interest Rate (%)</label>
              <span className="font-bold text-slate-900">{rate.toFixed(1)}%</span>
            </div>
            <input type="range" min="5" max="36" step="0.5" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
          </div>
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-semibold text-slate-700">Tenure (Months)</label>
              <span className="font-bold text-slate-900">{tenure} mo</span>
            </div>
            <input type="range" min="6" max="120" step="6" value={tenure} onChange={(e) => setTenure(Number(e.target.value))} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
          </div>
        </div>

        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              {results.status === "comfortably_affordable" ? <CheckCircle2 className="w-6 h-6 text-emerald-500" /> : 
               results.status === "not_recommended" ? <XCircle className="w-6 h-6 text-red-500" /> : 
               <AlertTriangle className="w-6 h-6 text-amber-500" />}
              <h3 className="font-bold text-slate-900 capitalize">{results.status.replace(/_/g, " ")}</h3>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-xs text-slate-500 uppercase font-semibold mb-1">New EMI</p>
                <p className="text-lg font-bold text-slate-900">{formatCurrency(results.emi)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase font-semibold mb-1">Total Interest</p>
                <p className="text-lg font-bold text-slate-900">{formatCurrency(results.totalInterest)}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200">
              <div>
                <p className="text-xs text-slate-500 uppercase font-semibold mb-1">New Burden</p>
                <p className={`text-lg font-bold ${(results.emiBurden*100) > 45 ? 'text-red-600' : 'text-slate-900'}`}>{(results.emiBurden * 100).toFixed(1)}%</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase font-semibold mb-1">Disposable Cash</p>
                <p className={`text-lg font-bold ${results.postLoanDisposable <= 0 ? 'text-red-600' : 'text-emerald-600'}`}>{formatCurrency(results.postLoanDisposable)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
