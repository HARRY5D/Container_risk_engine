'use client';
import React, { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getHealth, predictBatch } from '@/services/api';
import MetricCard from '@/components/cards/MetricCard';
import { RiskHistogram, RiskPieChart, TopRiskyContainers, DwellVsRiskChart } from '@/components/charts/RiskCharts';
import ContainerTable from '@/components/tables/ContainerTable';
import ContainerDetailDrawer from '@/components/ContainerDetailDrawer';
import type { PredictionResult, DashboardStats } from '@/types/container';
import {
  Shield, AlertTriangle, CheckCircle, BarChart3,
  RefreshCw, Wifi, WifiOff,
} from 'lucide-react';
import { motion } from 'framer-motion';

// ── Demo seed data (shown before real data loaded) ────────────────────────
import DEMO_DATA from '@/data/demo.json';

export default function DashboardPage() {
  const [results, setResults] = useState<PredictionResult[]>(DEMO_DATA as PredictionResult[]);
  const [selected, setSelected] = useState<PredictionResult | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const health = useQuery({ queryKey: ['health'], queryFn: getHealth, retry: 1 });

  const stats: DashboardStats = {
    total:    results.length,
    critical: results.filter((r) => r.Risk_Level === 'Critical').length,
    lowRisk:  results.filter((r) => r.Risk_Level === 'Low Risk').length,
    avgScore: results.length ? results.reduce((s, r) => s + r.Risk_Score, 0) / results.length : 0,
    above90:  results.filter((r) => r.Risk_Score > 90).length,
    above80:  results.filter((r) => r.Risk_Score > 80).length,
  };

  const alerts = results.filter((r) => r.Risk_Score > 85).slice(0, 5);

  // Auto refresh every 30 s
  useEffect(() => {
    if (autoRefresh) {
      timerRef.current = setInterval(() => health.refetch(), 30_000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [autoRefresh, health]);

  const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-4">{title}</h3>
      {children}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Shield className="text-blue-600" size={26} /> Risk Intelligence Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            AI-powered container shipment risk monitoring — Nirma Hackathon 2026
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border ${
            health.data ? 'bg-safe-light border-safe/30 text-safe' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 text-slate-400'
          }`}>
            {health.data ? <Wifi size={12} /> : <WifiOff size={12} />}
            {health.data ? `API Online · ${health.data.features} features` : 'API Offline (demo mode)'}
          </div>
          <button
            onClick={() => setAutoRefresh((v) => !v)}
            className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-full border transition-colors ${
              autoRefresh
                ? 'bg-blue-50 border-blue-300 text-blue-600'
                : 'border-slate-200 text-slate-400 dark:border-slate-600'
            }`}
          >
            <RefreshCw size={11} className={autoRefresh ? 'animate-spin' : ''} />
            Auto-refresh
          </button>
        </div>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <MetricCard title="Total Containers" value={stats.total.toLocaleString()}     icon={Shield}          delay={0}    />
        <MetricCard title="Critical"          value={stats.critical.toLocaleString()}  icon={AlertTriangle}   variant="critical" delay={0.05} />
        <MetricCard title="Low Risk"          value={stats.lowRisk.toLocaleString()}   icon={CheckCircle}     variant="safe"     delay={0.1} />
        <MetricCard title="Avg Risk Score"    value={stats.avgScore.toFixed(1)}        icon={BarChart3}       variant="warning"  delay={0.15} sub={`${stats.above80} above 80`} />
      </div>

      {/* Suspicious alerts */}
      {alerts.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="bg-critical-light dark:bg-critical-dark/20 border border-critical/30 rounded-xl px-5 py-4"
        >
          <p className="text-sm font-semibold text-critical flex items-center gap-2 mb-2">
            <AlertTriangle size={15} /> High-Risk Alerts (score &gt; 85)
          </p>
          <div className="flex flex-wrap gap-2">
            {alerts.map((a) => (
              <button
                key={a.Container_ID}
                onClick={() => setSelected(a)}
                className="text-xs bg-white dark:bg-slate-800 border border-critical/30 px-3 py-1 rounded-full text-critical hover:bg-critical hover:text-white transition-colors font-mono"
              >
                {a.Container_ID} — {a.Risk_Score.toFixed(0)}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card title="Risk Score Distribution">
          <RiskHistogram data={results} />
        </Card>
        <Card title="Critical vs Low Risk">
          <RiskPieChart data={results} />
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card title="Top 10 Riskiest Containers">
          <TopRiskyContainers data={results} />
        </Card>
        <Card title="Dwell Time vs Risk Score">
          <DwellVsRiskChart
            raw={results.map((r) => ({
              dwell: (r as any).Dwell_Time_Hours ?? 0,
              score: r.Risk_Score,
            }))}
          />
        </Card>
      </div>

      {/* Full table */}
      <Card title={`All Containers (${results.length})`}>
        <ContainerTable data={results} onRowClick={setSelected} />
      </Card>

      <ContainerDetailDrawer item={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
