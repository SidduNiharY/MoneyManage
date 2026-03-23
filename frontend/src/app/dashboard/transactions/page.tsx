"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { transactionApi, TransactionResponse } from "@/lib/api";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<TransactionResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadTransactions();
  }, [page]);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const res = await transactionApi.list(page, 15);
      setTransactions(res.data.content || []);
      setTotalPages(res.data.totalPages || 0);
    } catch {
      // No data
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

  const filtered = search
    ? transactions.filter(
        (tx) =>
          tx.merchantName.toLowerCase().includes(search.toLowerCase()) ||
          tx.categoryName.toLowerCase().includes(search.toLowerCase())
      )
    : transactions;

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Transactions</h1>
          <p className="text-gray-400 text-sm mt-1">
            All your categorized transactions
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <Search
            size={16}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search merchants or categories..."
            className="input-dark pl-10 text-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-16 skeleton rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 text-center text-gray-400">
          <p className="text-lg font-medium mb-2">No transactions found</p>
          <p className="text-sm">
            {search
              ? "Try a different search term"
              : "Upload your UPI transactions to see them here"}
          </p>
        </div>
      ) : (
        <>
          {/* Table */}
          <div className="glass-card overflow-hidden">
            {/* Header */}
            <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 border-b border-white/5 text-xs font-medium text-gray-500 uppercase tracking-wider">
              <div className="col-span-4">Merchant</div>
              <div className="col-span-2">Category</div>
              <div className="col-span-2">Date</div>
              <div className="col-span-2">Reference</div>
              <div className="col-span-2 text-right">Amount</div>
            </div>

            {/* Rows */}
            <div className="divide-y divide-white/5">
              {filtered.map((tx, i) => (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 px-6 py-4 hover:bg-white/[0.02] transition-colors"
                >
                  {/* Merchant */}
                  <div className="col-span-4 flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-sm"
                      style={{
                        backgroundColor: tx.categoryColor + "15",
                      }}
                    >
                      {tx.categoryIcon}
                    </div>
                    <span className="font-medium text-sm truncate">
                      {tx.merchantName}
                    </span>
                  </div>
                  {/* Category */}
                  <div className="col-span-2 flex items-center">
                    <span
                      className="text-xs px-2.5 py-1 rounded-full font-medium"
                      style={{
                        backgroundColor: tx.categoryColor + "15",
                        color: tx.categoryColor,
                      }}
                    >
                      {tx.categoryName}
                    </span>
                  </div>
                  {/* Date */}
                  <div className="col-span-2 flex items-center text-sm text-gray-400">
                    {tx.transactionDate}
                  </div>
                  {/* Ref */}
                  <div className="col-span-2 flex items-center text-sm text-gray-500 font-mono truncate">
                    {tx.upiRef || "—"}
                  </div>
                  {/* Amount */}
                  <div className="col-span-2 flex items-center justify-end font-semibold text-sm">
                    {formatCurrency(tx.amount)}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-gray-500">
                Page {page + 1} of {totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(Math.max(0, page - 1))}
                  disabled={page === 0}
                  className="btn-secondary px-3 py-2 text-sm disabled:opacity-30"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                  disabled={page >= totalPages - 1}
                  className="btn-secondary px-3 py-2 text-sm disabled:opacity-30"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
