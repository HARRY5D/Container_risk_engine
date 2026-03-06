'use client';
import React, { useState } from 'react';
import ContainerForm from '@/components/forms/ContainerForm';
import RiskScoreGauge from '@/components/charts/RiskScoreGauge';
import RiskBadge from '@/components/RiskBadge';
import { usePrediction } from '@/hooks/usePrediction';
import type { ContainerInput } from '@/types/container';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle } from 'lucide-react';

export default function PredictPage() {
  const { mutate, data, isPending, error, reset } = usePrediction();
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(payload: ContainerInput) {
    setSubmitted(true);
    mutate(payload);
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Single Container Analysis</h1>
        <p className="text-sm text-slate-500 mt-1">Enter shipment details to get an instant risk assessment.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
          <ContainerForm onSubmit={handleSubmit} loading={isPending} />
        </div>

        {/* Result panel */}
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            {isPending && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-8 shadow-sm flex flex-col items-center gap-3"
              >
                <svg className="animate-spin h-8 w-8 text-blue-500" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                <p className="text-sm text-slate-500">Running ML pipeline…</p>
              </motion.div>
            )}

            {error && !isPending && (
              <motion.div
                key="error"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="bg-critical-light dark:bg-critical-dark/20 border border-critical/30 rounded-xl p-5"
              >
                <div className="flex items-center gap-2 text-critical mb-2">
                  <AlertCircle size={16} />
                  <span className="font-semibold text-sm">API Error</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Could not reach the Flask API. Ensure <code className="bg-slate-100 dark:bg-slate-700 px-1 rounded">python api.py</code> is running on port 5000.
                </p>
                <button onClick={reset} className="mt-3 text-xs underline text-critical">Dismiss</button>
              </motion.div>
            )}

            {data && !isPending && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm space-y-4"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Result</p>
                  <RiskBadge level={data.Risk_Level} />
                </div>

                <div className="flex justify-center">
                  <RiskScoreGauge score={data.Risk_Score} size={160} />
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-slate-50 dark:bg-slate-800 rounded-lg px-3 py-2">
                    <p className="text-xs text-slate-400">Container</p>
                    <p className="font-mono font-medium dark:text-white">{data.Container_ID}</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800 rounded-lg px-3 py-2">
                    <p className="text-xs text-slate-400">Confidence</p>
                    <p className="font-semibold dark:text-white">{(data.Model_Probability * 100).toFixed(1)}%</p>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
                  <p className="text-xs font-semibold text-slate-400 mb-1">Explanation</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{data.Explanation_Summary}</p>
                </div>
              </motion.div>
            )}

            {!submitted && !isPending && !data && (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 p-8 flex flex-col items-center gap-3 text-center"
              >
                <div className="w-14 h-14 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                </div>
                <p className="text-sm text-slate-400">Fill in the form and click<br /><strong>Analyze Container</strong> to get a risk score.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
