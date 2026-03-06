'use client';
import React from 'react';
import { scoreGradient } from '@/lib/utils';

interface GaugeProps {
  score: number;   // 0–100
  size?: number;
}

export default function RiskScoreGauge({ score, size = 160 }: GaugeProps) {
  const radius = size * 0.38;
  const cx = size / 2;
  const cy = size * 0.58;
  const startAngle = -200;
  const endAngle   = 20;
  const totalAngle = endAngle - startAngle;
  const angle      = startAngle + (score / 100) * totalAngle;

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const arcPath = (startDeg: number, endDeg: number, r: number) => {
    const x1 = cx + r * Math.cos(toRad(startDeg));
    const y1 = cy + r * Math.sin(toRad(startDeg));
    const x2 = cx + r * Math.cos(toRad(endDeg));
    const y2 = cy + r * Math.sin(toRad(endDeg));
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
  };

  const color = scoreGradient(score);
  const needleX = cx + (radius - 8) * Math.cos(toRad(angle));
  const needleY = cy + (radius - 8) * Math.sin(toRad(angle));

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size * 0.75} className="overflow-visible">
        {/* Track */}
        <path
          d={arcPath(startAngle, endAngle, radius)}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={size * 0.09}
          strokeLinecap="round"
        />
        {/* Filled arc */}
        <path
          d={arcPath(startAngle, angle, radius)}
          fill="none"
          stroke={color}
          strokeWidth={size * 0.09}
          strokeLinecap="round"
        />
        {/* Needle dot */}
        <circle cx={needleX} cy={needleY} r={size * 0.045} fill={color} />
        {/* Score text */}
        <text
          x={cx}
          y={cy + 4}
          textAnchor="middle"
          fontSize={size * 0.22}
          fontWeight="700"
          fill={color}
        >
          {score.toFixed(1)}
        </text>
        <text x={cx} y={cy + size * 0.15} textAnchor="middle" fontSize={size * 0.09} fill="#94a3b8">
          / 100
        </text>
      </svg>
    </div>
  );
}
