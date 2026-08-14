"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, PieChart, Activity, Loader2 } from "lucide-react";
import { DEMO_PROFILES } from "@/features/assessment/DemoProfiles";
import { submitAssessment } from "@/lib/api";
import { motion, AnimatePresence } from "motion/react";

export default function Home() {
  const [isDemoLoading, setIsDemoLoading] = useState<string | null>(null);

  const runDemoFlow = async (profileKey: keyof typeof DEMO_PROFILES) => {
    try {
      setIsDemoLoading(profileKey);
      
      const profileData = DEMO_PROFILES[profileKey];
      
      await submitAssessment(profileData);
      
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api/v1";
      const decisionResponse = await fetch(`${API_BASE_URL}/decision/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileData),
      });

      if (!decisionResponse.ok) {
        throw new Error("Failed to analyze demo profile");
      }

      const decisionData = await decisionResponse.json();
      
      sessionStorage.setItem("finsight_decision", JSON.stringify(decisionData));
      sessionStorage.setItem("finsight_decision_input", JSON.stringify(profileData));
      window.location.href = "/dashboard";
    } catch (err) {
      console.error(err);
      alert("Demo flow failed. Please ensure the backend is running.");
      setIsDemoLoading(null);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { 
      opacity: 1, 
      y: 0, 
      transition: { type: "spring" as const, stiffness: 300, damping: 24 } 
    }
  };

  return (
    <div className="flex flex-col flex-1">
      <section className="bg-[var(--color-background)] py-16 sm:py-24 relative overflow-hidden flex flex-col items-center justify-center min-h-[70vh]">
        
        <AnimatePresence>
          {isDemoLoading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-white/80 backdrop-blur-xl z-50 flex flex-col items-center justify-center"
            >
              <Loader2 className="w-10 h-10 animate-spin text-[#0071e3] mb-4" />
              <p className="text-[19px] font-semibold text-[#1d1d1f] mb-1">Analyzing Financial Profile...</p>
              <p className="text-[14px] text-[#1d1d1f]/60">Processing data securely.</p>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10"
        >
          <motion.h1 variants={itemVariants} className="text-5xl sm:text-7xl font-bold tracking-tight mb-6 text-[#1d1d1f] leading-tight">
            Understand Your Money. <br className="hidden sm:block" />
            <span className="text-[#0071e3]">Make Better Decisions.</span>
          </motion.h1>
          
          <motion.p variants={itemVariants} className="text-[19px] sm:text-[21px] text-[#1d1d1f]/70 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
            An AI-assisted financial decision platform that helps you understand your financial health, evaluate borrowing affordability, and build resilience.
          </motion.p>
          
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link href="/assessment">
              <motion.button 
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto px-8 py-4 bg-[#1d1d1f] text-white font-medium rounded-full shadow-sm hover:bg-black transition-colors flex items-center justify-center gap-2 text-[17px]"
              >
                Check My Financial Health <ArrowRight className="w-5 h-5" />
              </motion.button>
            </Link>
          </motion.div>

          <motion.div variants={itemVariants} className="max-w-3xl mx-auto mt-8">
            <p className="text-[12px] font-semibold text-[#1d1d1f]/40 uppercase tracking-widest mb-6">Or try a demo profile</p>
            <div className="grid sm:grid-cols-3 gap-4">
              <motion.button 
                whileTap={{ scale: 0.98 }}
                onClick={() => runDemoFlow("HEALTHY")} 
                disabled={!!isDemoLoading}
                className="p-5 bg-white border border-black/5 rounded-2xl shadow-sm hover:shadow-md transition-all text-left group disabled:opacity-50"
              >
                <div className="w-8 h-8 rounded-full bg-[#34c759]/10 text-[#248a3d] flex items-center justify-center mb-3">
                  <Activity className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-[#1d1d1f] mb-1">Healthy Demo</h3>
                <p className="text-[13px] text-[#1d1d1f]/60 font-medium">Strong cash flow and low debt.</p>
              </motion.button>

              <motion.button 
                whileTap={{ scale: 0.98 }}
                onClick={() => runDemoFlow("MODERATE")} 
                disabled={!!isDemoLoading}
                className="p-5 bg-white border border-black/5 rounded-2xl shadow-sm hover:shadow-md transition-all text-left group disabled:opacity-50"
              >
                <div className="w-8 h-8 rounded-full bg-[#ff9f0a]/10 text-[#b57107] flex items-center justify-center mb-3">
                  <PieChart className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-[#1d1d1f] mb-1">Moderate Demo</h3>
                <p className="text-[13px] text-[#1d1d1f]/60 font-medium">Average savings and manageable debt.</p>
              </motion.button>

              <motion.button 
                whileTap={{ scale: 0.98 }}
                onClick={() => runDemoFlow("HIGH_RISK")} 
                disabled={!!isDemoLoading}
                className="p-5 bg-white border border-black/5 rounded-2xl shadow-sm hover:shadow-md transition-all text-left group disabled:opacity-50"
              >
                <div className="w-8 h-8 rounded-full bg-[#ff3b30]/10 text-[#c8271e] flex items-center justify-center mb-3">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-[#1d1d1f] mb-1">High-Risk Demo</h3>
                <p className="text-[13px] text-[#1d1d1f]/60 font-medium">Negative cash flow and heavy debt.</p>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      </section>

      <section className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-bold text-[#1d1d1f] mb-5 tracking-tight">How FinSight Works</h2>
            <p className="text-[19px] text-[#1d1d1f]/60 max-w-2xl mx-auto font-medium">Get a complete picture of your financial standing in three simple steps.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <motion.div className="bg-white rounded-3xl p-10 border border-black/5 shadow-sm relative overflow-hidden group">
              <div className="w-12 h-12 bg-[#0071e3]/10 text-[#0071e3] rounded-2xl flex items-center justify-center mb-6">
                <PieChart className="w-6 h-6" />
              </div>
              <p className="text-[#0071e3] font-semibold text-[12px] uppercase tracking-widest mb-3">Step 1</p>
              <h3 className="text-[21px] font-semibold text-[#1d1d1f] mb-3">Financial Profile</h3>
              <p className="text-[15px] text-[#1d1d1f]/70 leading-relaxed font-medium">
                Enter your income, expenses, current debts, and savings. Your data is processed securely and never shared.
              </p>
            </motion.div>

            <motion.div className="bg-white rounded-3xl p-10 border border-black/5 shadow-sm relative overflow-hidden group">
              <div className="w-12 h-12 bg-[#34c759]/10 text-[#34c759] rounded-2xl flex items-center justify-center mb-6">
                <Activity className="w-6 h-6" />
              </div>
              <p className="text-[#34c759] font-semibold text-[12px] uppercase tracking-widest mb-3">Step 2</p>
              <h3 className="text-[21px] font-semibold text-[#1d1d1f] mb-3">Health Analysis</h3>
              <p className="text-[15px] text-[#1d1d1f]/70 leading-relaxed font-medium">
                Our deterministic engine calculates your health score, debt burden ratio, and disposable income instantly.
              </p>
            </motion.div>

            <motion.div className="bg-white rounded-3xl p-10 border border-black/5 shadow-sm relative overflow-hidden group">
              <div className="w-12 h-12 bg-[#ff3b30]/10 text-[#ff3b30] rounded-2xl flex items-center justify-center mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <p className="text-[#ff3b30] font-semibold text-[12px] uppercase tracking-widest mb-3">Step 3</p>
              <h3 className="text-[21px] font-semibold text-[#1d1d1f] mb-3">Stress Testing</h3>
              <p className="text-[15px] text-[#1d1d1f]/70 leading-relaxed font-medium">
                Test your finances against job loss or emergencies. Get rule-based insights to understand risks clearly.
              </p>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
