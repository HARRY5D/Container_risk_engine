'use client';
import React, { useState } from 'react';
import BatchUpload from '@/components/BatchUpload';
import ContainerTable from '@/components/tables/ContainerTable';
import ContainerDetailDrawer from '@/components/ContainerDetailDrawer';
import { RiskHistogram, RiskPieChart } from '@/components/charts/RiskCharts';
import { useBatchPrediction } from '@/hooks/usePrediction';
import type { ContainerInput, PredictionResult } from '@/types/container';
import { AlertCircle, Rocket } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function BatchPage() {
  const [rows, setRows]         = useState<ContainerInput[]>([]);
  const [fileName, setFileName] = useState<string | undefined>();
  const [selected, setSelected] = useState<PredictionResult | null>(null);
  const { mutate, data, isPending, error, reset } = useBatchPrediction();

  function handleParsed(parsed: ContainerInput[], name: string) {
    setRows(parsed);
    setFileName(name);
    reset();
  }

  function handleRun() {
    if (rows.length) mutate(rows);
  }

  const predictions = data?.predictions ?? [];
  const critical    = predictions.filter((p) => p.Risk_Level === 'Critical').length;

  const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-4">{title}</h3>
      {children}
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Batch Prediction</h1>
        <p className="text-sm text-slate-500 mt-1">Upload a CSV file to score multiple containers at once.</p>
      </div>

      {/* Upload zone */}
      <BatchUpload
        onParsed={(parsed) => {
          setRows(parsed);
          setFileName('containers.csv');
          reset();
        }}
        fileName={fileName}
        onClear={() => { setRows([]); setFileName(undefined); reset(); }}
      />

      {rows.length > 0 && !data && (
        <div className="flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl px-5 py-4">
          <p className="text-sm text-blue-700 dark:text-blue-300">
            <strong>{rows.length}</strong> containers loaded and ready.
          </p>
          <button
            onClick={handleRun}
            disabled={isPending}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-lg px-5 py-2 text-sm font-semibold transition-colors"
          >
            {isPending ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Running…
              </>
            ) : (
              <><Rocket size={14} /> Run Batch Prediction</>
            )}
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 bg-critical-light dark:bg-critical-dark/20 border border-critical/30 rounded-xl px-5 py-4 text-critical text-sm">
          <AlertCircle size={15} />
          API unreachable. Start the Flask server: <code className="bg-white/50 px-1 rounded">python api.py</code>
        </div>
      )}

      <AnimatePresence>
        {predictions.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            {/* Summary banner */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              {[
                { label: 'Total',    value: predictions.length },
                { label: 'Critical', value: critical,                        cls: 'text-critical' },
                { label: 'Low Risk', value: predictions.length - critical,   cls: 'text-safe' },
                { label: 'Avg Score', value: (predictions.reduce((s,p) => s + p.Risk_Score, 0) / predictions.length).toFixed(1) },
              ].map(({ label, value, cls }) => (
                <div key={label} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 py-4">
                  <p className={`text-2xl font-bold ${cls ?? 'dark:text-white'}`}>{value}</p>
                  <p className="text-xs text-slate-400 mt-1">{label}</p>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card title="Risk Score Distribution"><RiskHistogram data={predictions} /></Card>
              <Card title="Critical vs Low Risk"><RiskPieChart data={predictions} /></Card>
            </div>

            {/* Table */}
            <Card title="Prediction Results">
              <ContainerTable data={predictions} onRowClick={setSelected} />
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <ContainerDetailDrawer item={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
