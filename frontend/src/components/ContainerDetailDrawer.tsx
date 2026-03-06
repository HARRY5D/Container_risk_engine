'use client';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import type { PredictionResult } from '@/types/container';
import RiskBadge from '@/components/RiskBadge';
import RiskScoreGauge from '@/components/charts/RiskScoreGauge';

interface Props {
  item: PredictionResult | null;
  onClose: () => void;
}

const FEATURES = [
  { key: 'high weight discrepancy', label: 'Weight Discrepancy', icon: AlertTriangle, color: 'text-warning' },
  { key: 'excessive dwell time',    label: 'Excessive Dwell',    icon: AlertTriangle, color: 'text-critical' },
  { key: 'rare importer',           label: 'Rare Importer',      icon: Info,          color: 'text-blue-500' },
  { key: 'rare exporter',           label: 'Rare Exporter',      icon: Info,          color: 'text-blue-500' },
  { key: 'unusual',                 label: 'Unusual Route',      icon: AlertTriangle, color: 'text-warning' },
  { key: 'night-time',              label: 'Night-time Filing',  icon: Info,          color: 'text-blue-500' },
  { key: 'anomalous',               label: 'Anomaly Detected',   icon: AlertTriangle, color: 'text-critical' },
];

export default function ContainerDetailDrawer({ item, onClose }: Props) {
  const triggeredFlags = FEATURES.filter((f) =>
    item?.Explanation_Summary.toLowerCase().includes(f.key)
  );

  return (
    <AnimatePresence>
      {item && (
        <>
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }} animate={{ opacity: 0.4 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black"
          />
          <motion.aside
            key="drawer"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed right-0 top-0 h-full w-full max-w-md z-50 bg-white dark:bg-slate-900 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b dark:border-slate-700">
              <div>
                <p className="text-xs text-slate-400 font-mono uppercase tracking-wide">Container</p>
                <p className="font-bold text-lg dark:text-white">{item.Container_ID}</p>
              </div>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Gauge + Badge */}
              <div className="flex items-center justify-around">
                <RiskScoreGauge score={item.Risk_Score} size={150} />
                <div className="text-center space-y-2">
                  <RiskBadge level={item.Risk_Level} size="lg" />
                  <p className="text-sm text-slate-500">
                    Confidence <span className="font-semibold text-slate-700 dark:text-slate-200">{(item.Model_Probability * 100).toFixed(1)}%</span>
                  </p>
                </div>
              </div>

              {/* Explanation */}
              <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">AI Explanation</p>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{item.Explanation_Summary}</p>
              </div>

              {/* Risk flags */}
              {triggeredFlags.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">Risk Signals</p>
                  <div className="space-y-2">
                    {triggeredFlags.map(({ label, icon: Icon, color }) => (
                      <div key={label} className="flex items-center gap-2 text-sm">
                        <Icon size={14} className={color} />
                        <span className="dark:text-slate-200">{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* No flags */}
              {item.Risk_Level === 'Low Risk' && triggeredFlags.length === 0 && (
                <div className="flex items-center gap-2 text-safe">
                  <CheckCircle size={16} />
                  <span className="text-sm">No significant risk signals detected.</span>
                </div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
