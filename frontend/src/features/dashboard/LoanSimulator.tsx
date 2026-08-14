"use client";

import React, { useState, useEffect } from "react";
import { formatCurrency } from "@/lib/utils";
import { CheckCircle2, AlertTriangle, XCircle, ChevronRight } from "lucide-react";

interface LoanSimulatorProps {
  totalIncome: number;
  totalExpenses: number;
  existingEmi: number;
}

export function LoanSimulator({ totalIncome, totalExpenses, existingEmi }: LoanSimulatorProps) {
  const maxComfortableEmi = totalIncome * 0.25;
  const availableEmi = Math.max(0, maxComfortableEmi - existingEmi);
  
  const baseRate = 12.0; 

  const calcAmount = (emiTarget: number, rate: number, tenure: number) => {
    if (emiTarget <= 0) return 0;
    const r = rate / 12 / 100;
    return emiTarget * ( (Math.pow(1+r, tenure) - 1) / (r * Math.pow(1+r, tenure)) );
  };

  const conservativeAmount = Math.round(calcAmount(Math.max(0, totalIncome * 0.15 - existingEmi), baseRate, 36) / 10000) * 10000;
  const balancedAmount = Math.round(calcAmount(Math.max(0, totalIncome * 0.25 - existingEmi), baseRate, 48) / 10000) * 10000;
  const aggressiveAmount = Math.round(calcAmount(Math.max(0, totalIncome * 0.35 - existingEmi), baseRate, 60) / 10000) * 10000;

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
    <div>
      <div className="mb-12">
        <h2 className="text-3xl font-bold tracking-tight mb-2">Loan Simulator</h2>
        <p className="text-slate-500 text-lg font-medium">Evaluate how a new loan affects your monthly budget.</p>
      </div>

      <div className="flex gap-2 sm:gap-4 mb-12 overflow-x-auto pb-2">
        <button onClick={() => { setAmount(conservativeAmount || 50000); setTenure(36); setRate(baseRate); }} className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-full text-sm font-semibold transition-colors whitespace-nowrap">
          Conservative
        </button>
        <button onClick={() => { setAmount(balancedAmount || 150000); setTenure(48); setRate(baseRate); }} className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-full text-sm font-semibold transition-colors whitespace-nowrap">
          Balanced
        </button>
        <button onClick={() => { setAmount(aggressiveAmount || 300000); setTenure(60); setRate(baseRate); }} className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-full text-sm font-semibold transition-colors whitespace-nowrap">
          Aggressive
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-12 lg:gap-24 items-start">
        {/* INPUTS */}
        <div className="lg:col-span-5 space-y-10">
          <div>
            <div className="flex justify-between items-baseline mb-3">
              <label className="text-sm font-semibold text-slate-500 uppercase tracking-widest">Amount</label>
              <span className="text-2xl font-bold text-slate-900">{formatCurrency(amount)}</span>
            </div>
            <input type="range" min="10000" max="5000000" step="10000" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
          </div>
          <div>
            <div className="flex justify-between items-baseline mb-3">
              <label className="text-sm font-semibold text-slate-500 uppercase tracking-widest">Rate</label>
              <span className="text-2xl font-bold text-slate-900">{rate.toFixed(1)}%</span>
            </div>
            <input type="range" min="5" max="36" step="0.5" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
          </div>
          <div>
            <div className="flex justify-between items-baseline mb-3">
              <label className="text-sm font-semibold text-slate-500 uppercase tracking-widest">Tenure</label>
              <span className="text-2xl font-bold text-slate-900">{tenure} mo</span>
            </div>
            <input type="range" min="6" max="120" step="6" value={tenure} onChange={(e) => setTenure(Number(e.target.value))} className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
          </div>
        </div>

        <div className="hidden lg:flex lg:col-span-1 justify-center items-center">
          <ChevronRight className="w-8 h-8 text-slate-300" />
        </div>

        {/* OUTPUT */}
        <div className="lg:col-span-6 flex flex-col justify-center bg-slate-50 p-8 sm:p-10 rounded-3xl border border-slate-100">
          <div className="mb-4">
            <span className="text-sm font-semibold text-slate-500 uppercase tracking-widest block mb-2">Monthly EMI</span>
            <div className="text-7xl sm:text-8xl font-bold tracking-tighter text-[#1d1d1f]">
              {formatCurrency(results.emi)}
            </div>
          </div>
          
          <div className="mt-6 border-t border-black/5 pt-6">
            <div className="flex items-center gap-3 mb-3">
              {results.status === "comfortably_affordable" ? <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" /> : 
               results.status === "not_recommended" ? <XCircle className="w-6 h-6 text-red-600 shrink-0" /> : 
               <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />}
              <h3 className="text-2xl font-bold text-[#1d1d1f] capitalize">{results.status.replace(/_/g, " ")}</h3>
            </div>
            <p className="text-lg text-slate-600 font-medium mb-8 leading-relaxed max-w-lg">
              {results.reason}
            </p>
            
            <div className="grid grid-cols-2 gap-x-12 gap-y-6">
              <div>
                <span className="text-sm font-semibold text-slate-500 uppercase tracking-widest block mb-1">Total Interest</span>
                <span className="text-2xl font-bold">{formatCurrency(results.totalInterest)}</span>
              </div>
              <div>
                <span className="text-sm font-semibold text-slate-500 uppercase tracking-widest block mb-1">New Burden</span>
                <span className={`text-2xl font-bold ${(results.emiBurden*100) > 45 ? 'text-red-600' : 'text-slate-900'}`}>
                  {(results.emiBurden * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
