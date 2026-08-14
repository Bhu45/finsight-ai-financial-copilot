"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, PieChart, Activity, Loader2 } from "lucide-react";
import { DEMO_PROFILES } from "@/features/assessment/DemoProfiles";
import { submitAssessment } from "@/lib/api";

export default function Home() {
  const [isDemoLoading, setIsDemoLoading] = useState<string | null>(null);

  const runDemoFlow = async (profileKey: keyof typeof DEMO_PROFILES) => {
    try {
      setIsDemoLoading(profileKey);
      
      const profileData = DEMO_PROFILES[profileKey];
      
      // 1. Submit Assessment
      await submitAssessment(profileData);
      
      // 2. Call Decision Engine API
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
      const decisionResponse = await fetch(`${API_BASE_URL}/decision/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileData),
      });

      if (!decisionResponse.ok) {
        throw new Error("Failed to analyze demo profile");
      }

      const decisionData = await decisionResponse.json();
      
      // 3. Save to session storage and route to dashboard
      sessionStorage.setItem("finsight_decision", JSON.stringify(decisionData));
      sessionStorage.setItem("finsight_decision_input", JSON.stringify(profileData));
      window.location.href = "/dashboard";
    } catch (err) {
      console.error(err);
      alert("Demo flow failed. Please ensure the backend is running.");
      setIsDemoLoading(null);
    }
  };

  return (
    <div className="flex flex-col flex-1">
      {/* Hero Section */}
      <section className="bg-slate-900 text-white py-20 sm:py-28 relative overflow-hidden">
        
        {/* Loading Overlay */}
        {isDemoLoading && (
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
            <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
            <p className="text-xl font-bold text-white mb-2">Analyzing Financial Profile...</p>
            <p className="text-slate-300">Passing demo data through the decision engine.</p>
          </div>
        )}

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6">
            Understand Your Money. <br className="hidden sm:block" />
            <span className="text-blue-400">Make Better Decisions.</span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto mb-10">
            An AI-assisted financial decision platform that helps you understand your financial health, evaluate borrowing affordability, and make more informed decisions.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <Link 
              href="/assessment" 
              className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
            >
              Check My Financial Health <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 max-w-2xl mx-auto backdrop-blur-md">
            <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Or Try a Demo Profile</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button 
                onClick={() => runDemoFlow("HEALTHY")} 
                disabled={!!isDemoLoading}
                className="px-4 py-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-lg hover:bg-emerald-500/20 transition-colors font-medium text-sm disabled:opacity-50"
              >
                Try Healthy Demo
              </button>
              <button 
                onClick={() => runDemoFlow("MODERATE")} 
                disabled={!!isDemoLoading}
                className="px-4 py-2 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-lg hover:bg-amber-500/20 transition-colors font-medium text-sm disabled:opacity-50"
              >
                Try Moderate Demo
              </button>
              <button 
                onClick={() => runDemoFlow("HIGH_RISK")} 
                disabled={!!isDemoLoading}
                className="px-4 py-2 bg-rose-500/10 text-rose-400 border border-rose-500/30 rounded-lg hover:bg-rose-500/20 transition-colors font-medium text-sm disabled:opacity-50"
              >
                Try High-Risk Demo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">How FinSight Works</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">Get a complete picture of your financial standing in three simple steps.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-slate-50 rounded-2xl p-8 border border-slate-100 relative overflow-hidden group hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-6">
                <PieChart className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3">1. Tell us about your finances</h3>
              <p className="text-slate-600 leading-relaxed">
                Enter your income, expenses, current debts, and savings. Your data is processed securely and is never shared.
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-8 border border-slate-100 relative overflow-hidden group hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center mb-6">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3">2. Analyze your financial health</h3>
              <p className="text-slate-600 leading-relaxed">
                Our deterministic engine calculates your health score, debt burden ratio, and disposable income.
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-8 border border-slate-100 relative overflow-hidden group hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3">3. Explore safer decisions</h3>
              <p className="text-slate-600 leading-relaxed">
                Use the What-If Simulator and get AI-powered explanations to understand the risks before taking on new debt.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
