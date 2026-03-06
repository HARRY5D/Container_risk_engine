'use client';
import React from 'react';
import { cn } from '@/lib/utils';

interface RiskBadgeProps {
  level: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function RiskBadge({ level, size = 'md' }: RiskBadgeProps) {
  const isCritical = level === 'Critical';
  const sizes = { sm: 'text-xs px-2 py-0.5', md: 'text-sm px-3 py-1', lg: 'text-base px-4 py-1.5' };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-semibold rounded-full border',
        isCritical
          ? 'bg-critical-light border-critical/40 text-critical'
          : 'bg-safe-light border-safe/40 text-safe',
        sizes[size]
      )}
    >
      <span className={cn('w-2 h-2 rounded-full', isCritical ? 'bg-critical' : 'bg-safe')} />
      {level}
    </span>
  );
}
