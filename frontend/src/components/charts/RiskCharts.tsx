'use client';
import React, { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area, CartesianGrid,
} from 'recharts';
import type { PredictionResult } from '@/types/container';

// ── Histogram bins for risk scores ─────────────────────────────────────────
export function RiskHistogram({ data }: { data: PredictionResult[] }) {
  const bins = useMemo(() => {
    const b = Array.from({ length: 10 }, (_, i) => ({
      range: `${i * 10}–${i * 10 + 10}`,
      count: 0,
    }));
    data.forEach(({ Risk_Score }) => {
      const idx = Math.min(Math.floor(Risk_Score / 10), 9);
      b[idx].count++;
    });
    return b;
  }, [data]);

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={bins} margin={{ left: -10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
        <XAxis dataKey="range" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip
          contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }}
          formatter={(v: number) => [v, 'Containers']}
        />
        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
          {bins.map((b, i) => (
            <Cell
              key={i}
              fill={i >= 7 ? '#dc2626' : i >= 4 ? '#d97706' : '#16a34a'}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ── Pie chart: Critical vs Low Risk ────────────────────────────────────────
export function RiskPieChart({ data }: { data: PredictionResult[] }) {
  const counts = useMemo(() => {
    const critical = data.filter((d) => d.Risk_Level === 'Critical').length;
    return [
      { name: 'Critical', value: critical },
      { name: 'Low Risk', value: data.length - critical },
    ];
  }, [data]);

  const COLORS = ['#dc2626', '#16a34a'];

  return (
    <ResponsiveContainer width="100%" height={240}>
      {/* bumped height slightly to make space for legend */}
      <PieChart>
        <Pie
          data={counts}
          cx="50%"
          cy="45%"                // shift slightly upward so labels don't collide with legend
          innerRadius={55}
          outerRadius={85}
          paddingAngle={4}         // give a little more breathing room between slices
          dataKey="value"
          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
          labelLine={false}
          labelStyle={{ fontSize: 10 }}
        >
          {counts.map((_, i) => (
            <Cell key={i} fill={COLORS[i]} />
          ))}
        </Pie>
        {/* position legend at bottom center, give some extra height so it doesn't float over the chart */}
        <Legend
          layout="horizontal"
          verticalAlign="bottom"
          align="center"
          height={36}
          wrapperStyle={{ fontSize: 11 }}
        />
        <Tooltip formatter={(v: number) => [v, 'Containers']} />
      </PieChart>
    </ResponsiveContainer>
  );
}

// ── Top 10 riskiest containers bar chart ───────────────────────────────────
export function TopRiskyContainers({ data }: { data: PredictionResult[] }) {
  const top10 = useMemo(
    () =>
      [...data]
        .sort((a, b) => b.Risk_Score - a.Risk_Score)
        .slice(0, 10)
        .map((d) => ({ id: d.Container_ID, score: d.Risk_Score })),
    [data]
  );

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={top10} layout="vertical" margin={{ left: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
        <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
        <YAxis dataKey="id" type="category" tick={{ fontSize: 11 }} width={90} />
        <Tooltip formatter={(v: number) => [`${v}`, 'Risk Score']} />
        <Bar dataKey="score" fill="#dc2626" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// ── Dwell time vs risk score scatter (area trend) ──────────────────────────
export function DwellVsRiskChart({ raw }: { raw: Array<{ dwell: number; score: number }> }) {
  const sorted = useMemo(
    () => [...raw].sort((a, b) => a.dwell - b.dwell).slice(0, 200),
    [raw]
  );

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={sorted} margin={{ left: -10 }}>
        <defs>
          <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
        <XAxis dataKey="dwell" tick={{ fontSize: 11 }} label={{ value: 'Dwell (hrs)', position: 'insideBottomRight', offset: -5, fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
        <Tooltip formatter={(v: number) => [`${v.toFixed(1)}`, 'Risk Score']} labelFormatter={(l) => `Dwell: ${l}h`} />
        <Area type="monotone" dataKey="score" stroke="#3b82f6" fill="url(#scoreGrad)" strokeWidth={2} dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
