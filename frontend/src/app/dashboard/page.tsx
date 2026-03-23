"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  IndianRupee,
  TrendingUp,
  Receipt,
  ArrowUpRight,
  Upload,
} from "lucide-react";
import Link from "next/link";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { transactionApi, DashboardData } from "@/lib/api";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const res = await transactionApi.dashboard();
      setData(res.data);
    } catch {
      // No data yet
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 skeleton" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card p-6 h-32 skeleton" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="glass-card p-6 h-80 skeleton" />
          <div className="glass-card p-6 h-80 skeleton" />
        </div>
      </div>
    );
  }

  // Empty state
  if (!data || data.totalTransactions === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="w-20 h-20 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto mb-6 pulse-glow">
            <Upload size={32} className="text-purple-400" />
          </div>
          <h2 className="text-2xl font-bold mb-3">No transactions yet</h2>
          <p className="text-gray-400 mb-8 max-w-md">
            Upload your UPI transaction export (CSV) to see your spending
            breakdown with AI-powered categorization.
          </p>
          <Link href="/dashboard/upload" className="btn-primary inline-flex items-center gap-2">
            <Upload size={18} />
            Upload Transactions
          </Link>
        </motion.div>
      </div>
    );
  }

  const pieData = data.categorySummary.map((cat) => ({
    name: cat.categoryName,
    value: cat.totalAmount,
    color: cat.color,
    icon: cat.icon,
    percentage: cat.percentage,
  }));

  const barData = data.monthlySummary.map((m) => ({
    month: m.month,
    amount: m.totalAmount,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Your spending overview</p>
        </div>
        <Link
          href="/dashboard/upload"
          className="btn-primary text-sm px-4 py-2 flex items-center gap-2"
        >
          <Upload size={16} />
          Upload
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            label: "Total Spending",
            value: formatCurrency(data.totalSpending),
            icon: IndianRupee,
            gradient: "from-violet-500/20 to-violet-600/5",
            iconColor: "text-violet-400",
          },
          {
            label: "Transactions",
            value: data.totalTransactions.toString(),
            icon: Receipt,
            gradient: "from-cyan-500/20 to-cyan-600/5",
            iconColor: "text-cyan-400",
          },
          {
            label: "Categories",
            value: data.categorySummary.length.toString(),
            icon: TrendingUp,
            gradient: "from-amber-500/20 to-amber-600/5",
            iconColor: "text-amber-400",
          },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card glass-card-hover p-6"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-400 mb-1">{stat.label}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center ${stat.iconColor}`}
              >
                <stat.icon size={20} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Pie Chart - Category Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <h3 className="text-lg font-semibold mb-4">Spending by Category</h3>
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="w-48 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-2 w-full">
              {pieData.slice(0, 6).map((cat, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="text-gray-300">
                      {cat.icon} {cat.name}
                    </span>
                  </div>
                  <span className="text-gray-400">
                    {cat.percentage.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Bar Chart - Monthly Spending */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6"
        >
          <h3 className="text-lg font-semibold mb-4">Monthly Spending</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis
                  dataKey="month"
                  stroke="#6b7280"
                  fontSize={12}
                  tickLine={false}
                />
                <YAxis
                  stroke="#6b7280"
                  fontSize={12}
                  tickLine={false}
                  tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    background: "rgba(15,15,25,0.95)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    color: "#f0f0f5",
                  }}
                  formatter={(value: any) => [formatCurrency(Number(value)), "Spending"]}
                />
                <Bar
                  dataKey="amount"
                  fill="url(#barGradient)"
                  radius={[6, 6, 0, 0]}
                />
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Recent Transactions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="glass-card p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Recent Transactions</h3>
          <Link
            href="/dashboard/transactions"
            className="text-sm text-purple-400 hover:text-purple-300 flex items-center gap-1"
          >
            View all <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="space-y-3">
          {data.recentTransactions.slice(0, 5).map((tx, i) => (
            <div
              key={tx.id}
              className="flex items-center justify-between p-3 rounded-xl hover:bg-white/3 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                  style={{ backgroundColor: tx.categoryColor + "20" }}
                >
                  {tx.categoryIcon}
                </div>
                <div>
                  <p className="font-medium text-sm">{tx.merchantName}</p>
                  <p className="text-xs text-gray-500">
                    {tx.categoryName} · {tx.transactionDate}
                  </p>
                </div>
              </div>
              <span className="font-semibold text-sm">
                {formatCurrency(tx.amount)}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
