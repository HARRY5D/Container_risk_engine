'use client';
import React from 'react';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

interface MetricCardProps {
  title: string;
  value: string | number;
  sub?: string;
  icon: LucideIcon;
  variant?: 'default' | 'critical' | 'safe' | 'warning';
  delay?: number;
}

const variantStyles = {
  default:  'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800',
  critical: 'border-critical/30 bg-critical-light/50 dark:bg-critical-dark/20',
  safe:     'border-safe/30 bg-safe-light/50 dark:bg-safe-dark/20',
  warning:  'border-warning/30 bg-warning-light/50 dark:bg-warning-dark/20',
};
const iconStyles = {
  default:  'text-blue-600 bg-blue-50 dark:bg-blue-900/30',
  critical: 'text-critical bg-critical-light dark:bg-critical-dark/30',
  safe:     'text-safe bg-safe-light dark:bg-safe-dark/30',
  warning:  'text-warning bg-warning-light dark:bg-warning-dark/30',
};

export default function MetricCard({
  title, value, sub, icon: Icon, variant = 'default', delay = 0,
}: MetricCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={cn('rounded-xl border p-5 flex items-center gap-4 shadow-sm', variantStyles[variant])}
    >
      <div className={cn('p-3 rounded-lg', iconStyles[variant])}>
        <Icon size={22} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">{title}</p>
        <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}
