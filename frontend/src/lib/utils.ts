import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function riskColor(level: string) {
  return level === 'Critical'
    ? 'text-critical bg-critical-light border-critical'
    : 'text-safe bg-safe-light border-safe';
}

export function scoreGradient(score: number): string {
  if (score >= 70) return '#dc2626';
  if (score >= 40) return '#d97706';
  return '#16a34a';
}
