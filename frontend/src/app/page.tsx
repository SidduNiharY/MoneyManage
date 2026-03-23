"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Upload, PieChart, Sparkles, Shield } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-4 md:px-12">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center">
            <span className="text-white font-bold text-sm">₹</span>
          </div>
          <span className="text-xl font-bold gradient-text">MoneyManage</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="btn-secondary text-sm px-4 py-2">
            Log in
          </Link>
          <Link href="/signup" className="btn-primary text-sm px-4 py-2">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-purple-500/20 bg-purple-500/5 text-purple-300 text-sm mb-8">
            <Sparkles size={14} />
            AI-Powered Expense Tracking
          </div>

          <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6">
            Know Where Your{" "}
            <span className="gradient-text">Money Goes</span>
          </h1>

          <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Upload your UPI transaction history and let AI automatically categorize
            every rupee — food, shopping, bills, and more. No manual tracking needed.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 justify-center">
            <Link
              href="/signup"
              className="btn-primary text-base px-8 py-3.5 flex items-center gap-2 w-full sm:w-auto justify-center"
            >
              Start Tracking Free
              <ArrowRight size={18} />
            </Link>
            <Link
              href="/login"
              className="btn-secondary text-base px-8 py-3.5 w-full sm:w-auto text-center"
            >
              I have an account
            </Link>
          </div>
        </motion.div>

        {/* Feature Cards */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-20 w-full max-w-4xl"
        >
          {[
            {
              icon: <Upload size={24} />,
              title: "Upload & Parse",
              desc: "Drop your Google Pay, PhonePe, or any UPI export CSV and we handle the rest.",
              color: "from-violet-500/20 to-violet-600/5",
            },
            {
              icon: <Sparkles size={24} />,
              title: "AI Categorization",
              desc: "Our AI reads merchant names and intelligently sorts them into spending categories.",
              color: "from-cyan-500/20 to-cyan-600/5",
            },
            {
              icon: <PieChart size={24} />,
              title: "Visual Insights",
              desc: "Beautiful charts show your spending breakdown — see exactly where every rupee goes.",
              color: "from-amber-500/20 to-amber-600/5",
            },
          ].map((feature, i) => (
            <div
              key={i}
              className="glass-card glass-card-hover p-6 text-left"
            >
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center text-white/80 mb-4`}
              >
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="text-center py-8 text-gray-500 text-sm border-t border-white/5">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Shield size={14} />
          Your data is encrypted and never shared
        </div>
        © 2026 MoneyManage. All rights reserved.
      </footer>
    </div>
  );
}
