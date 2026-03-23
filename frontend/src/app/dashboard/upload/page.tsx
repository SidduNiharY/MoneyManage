"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  CheckCircle2,
  XCircle,
  Loader2,
  CloudUpload,
  Sparkles,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { transactionApi, UploadResponse } from "@/lib/api";

export default function UploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResponse | null>(null);
  const [error, setError] = useState("");
  const [step, setStep] = useState<"select" | "uploading" | "done" | "error">("select");

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (f: File) => {
    const ext = f.name.split(".").pop()?.toLowerCase();
    if (!["csv", "txt"].includes(ext || "")) {
      setError("Please upload a CSV file exported from your UPI app.");
      setStep("error");
      return;
    }
    setFile(f);
    setError("");
  };

  const handleUpload = async () => {
    if (!file) return;
    setStep("uploading");
    setUploading(true);
    setError("");

    try {
      const res = await transactionApi.upload(file);
      setUploadResult(res.data);
      setStep("done");
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          "Upload failed. Please check the file format and try again."
      );
      setStep("error");
    } finally {
      setUploading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setUploadResult(null);
    setError("");
    setStep("select");
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold">Upload Transactions</h1>
        <p className="text-gray-400 text-sm mt-1">
          Upload your UPI transaction export (CSV) and we&apos;ll categorize everything
          with AI
        </p>
      </div>

      <AnimatePresence mode="wait">
        {/* Step 1: File Selection */}
        {step === "select" && (
          <motion.div
            key="select"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {/* Drop Zone */}
            <div
              className={`glass-card p-12 text-center border-2 border-dashed transition-all duration-300 cursor-pointer ${
                dragActive
                  ? "border-purple-500 bg-purple-500/5"
                  : "border-white/10 hover:border-white/20"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => document.getElementById("file-input")?.click()}
            >
              <input
                id="file-input"
                type="file"
                accept=".csv,.txt"
                onChange={handleFileSelect}
                className="hidden"
              />

              <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto mb-5">
                <CloudUpload
                  size={28}
                  className={`${
                    dragActive ? "text-purple-400" : "text-gray-400"
                  } transition-colors`}
                />
              </div>

              <p className="text-lg font-medium mb-2">
                {dragActive ? "Drop your file here" : "Drag & drop your CSV file"}
              </p>
              <p className="text-sm text-gray-500 mb-4">
                or click to browse files
              </p>
              <p className="text-xs text-gray-600">
                Supports CSV exports from Google Pay, PhonePe, Paytm, and other UPI
                apps
              </p>
            </div>

            {/* Selected File */}
            {file && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-4 mt-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                    <FileText size={18} className="text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-gray-500">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                  }}
                  className="text-gray-500 hover:text-gray-300 text-sm"
                >
                  Remove
                </button>
              </motion.div>
            )}

            {/* Upload Button */}
            {file && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={handleUpload}
                className="btn-primary w-full mt-4 flex items-center justify-center gap-2"
              >
                <Sparkles size={18} />
                Analyze with AI
              </motion.button>
            )}

            {/* Instructions */}
            <div className="mt-8 glass-card p-5">
              <h3 className="text-sm font-semibold mb-3 text-gray-300">
                How to export your transactions
              </h3>
              <div className="space-y-3 text-sm text-gray-400">
                {[
                  {
                    app: "Google Pay",
                    steps: "Open Google Pay → View all transactions → Export to CSV",
                  },
                  {
                    app: "PhonePe",
                    steps: "Open PhonePe → Transaction History → Download Statement",
                  },
                  {
                    app: "Paytm",
                    steps: "Open Paytm → Passbook → Download Statement as CSV",
                  },
                ].map((item, i) => (
                  <div key={i} className="flex gap-3">
                    <span className="text-purple-400 font-medium min-w-[100px]">
                      {item.app}
                    </span>
                    <span>{item.steps}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 2: Uploading */}
        {step === "uploading" && (
          <motion.div
            key="uploading"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-card p-12 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto mb-6 pulse-glow">
              <Loader2 size={28} className="text-purple-400 animate-spin" />
            </div>
            <h3 className="text-xl font-bold mb-2">Processing your file...</h3>
            <p className="text-gray-400 text-sm">
              Our AI is parsing and categorizing your transactions. This may take a
              moment.
            </p>
            <div className="mt-6 flex items-center justify-center gap-6 text-sm text-gray-500">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={14} className="text-green-400" />
                Parsing CSV
              </span>
              <span className="flex items-center gap-2">
                <Loader2 size={14} className="animate-spin text-purple-400" />
                AI Categorizing
              </span>
              <span className="text-gray-600">Saving</span>
            </div>
          </motion.div>
        )}

        {/* Step 3: Success */}
        {step === "done" && uploadResult && (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-12 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 size={28} className="text-green-400" />
            </div>
            <h3 className="text-xl font-bold mb-2">Upload Successful!</h3>
            <p className="text-gray-400 mb-6">
              <span className="text-white font-semibold">
                {uploadResult.totalTransactions}
              </span>{" "}
              transactions have been categorized from{" "}
              <span className="text-white">{uploadResult.fileName}</span>
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => router.push("/dashboard")}
                className="btn-primary px-6"
              >
                View Dashboard
              </button>
              <button onClick={reset} className="btn-secondary px-6">
                Upload Another
              </button>
            </div>
          </motion.div>
        )}

        {/* Error State */}
        {step === "error" && (
          <motion.div
            key="error"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-12 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-6">
              <XCircle size={28} className="text-red-400" />
            </div>
            <h3 className="text-xl font-bold mb-2">Upload Failed</h3>
            <p className="text-gray-400 mb-6 text-sm max-w-md mx-auto">
              {error}
            </p>
            <button onClick={reset} className="btn-primary px-6">
              Try Again
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
