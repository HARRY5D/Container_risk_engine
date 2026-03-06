'use client';
import React, { useState, useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
} from '@tanstack/react-table';
import type { PredictionResult } from '@/types/container';
import RiskBadge from '@/components/RiskBadge';
import { ChevronUp, ChevronDown, ChevronsUpDown, Download } from 'lucide-react';
import { cn } from '@/lib/utils';

const col = createColumnHelper<PredictionResult>();

const columns = [
  col.accessor('Container_ID', {
    header: 'Container ID',
    cell: (i) => <span className="font-mono text-sm font-medium">{i.getValue()}</span>,
  }),
  col.accessor('Risk_Score', {
    header: 'Risk Score',
    cell: (i) => {
      const v = i.getValue();
      const color = v >= 70 ? 'text-critical' : v >= 40 ? 'text-warning' : 'text-safe';
      return (
        <div className="flex items-center gap-2">
          <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className={cn('h-full rounded-full', v >= 70 ? 'bg-critical' : v >= 40 ? 'bg-warning' : 'bg-safe')}
              style={{ width: `${v}%` }}
            />
          </div>
          <span className={cn('font-semibold text-sm', color)}>{v.toFixed(1)}</span>
        </div>
      );
    },
  }),
  col.accessor('Risk_Level', {
    header: 'Risk Level',
    cell: (i) => <RiskBadge level={i.getValue()} size="sm" />,
  }),
  col.accessor('Model_Probability', {
    header: 'Confidence',
    cell: (i) => <span className="text-sm">{(i.getValue() * 100).toFixed(1)}%</span>,
  }),
  col.accessor('Explanation_Summary', {
    header: 'Explanation',
    cell: (i) => (
      <span className="text-xs text-slate-500 line-clamp-2 max-w-xs">{i.getValue()}</span>
    ),
  }),
];

interface Props {
  data: PredictionResult[];
  onRowClick?: (row: PredictionResult) => void;
  showExport?: boolean;
}

export default function ContainerTable({ data, onRowClick, showExport = true }: Props) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [showCriticalOnly, setShowCriticalOnly] = useState(false);
  const [scoreMin, setScoreMin] = useState(0);
  const [scoreMax, setScoreMax] = useState(100);

  const filtered = useMemo(
    () =>
      data.filter((d) => {
        if (showCriticalOnly && d.Risk_Level !== 'Critical') return false;
        if (d.Risk_Score < scoreMin || d.Risk_Score > scoreMax) return false;
        return true;
      }),
    [data, showCriticalOnly, scoreMin, scoreMax]
  );

  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 15 } },
  });

  function exportCsv() {
    const header = ['Container_ID', 'Risk_Score', 'Risk_Level', 'Model_Probability', 'Explanation_Summary'];
    const rows = filtered.map((d) =>
      [d.Container_ID, d.Risk_Score, d.Risk_Level, d.Model_Probability, `"${d.Explanation_Summary}"`].join(',')
    );
    const blob = new Blob([header.join(',') + '\n' + rows.join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'risk_predictions.csv';
    a.click();
  }

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder="Search containers…"
          className="border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-slate-800 dark:border-slate-600 dark:text-white"
        />
        <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showCriticalOnly}
            onChange={(e) => setShowCriticalOnly(e.target.checked)}
            className="accent-critical"
          />
          <span>Critical only</span>
        </label>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-slate-500">Score:</span>
          <input
            type="number" min={0} max={100} value={scoreMin}
            onChange={(e) => setScoreMin(+e.target.value)}
            className="w-14 border rounded px-1.5 py-1 text-sm dark:bg-slate-800 dark:border-slate-600"
          />
          <span>–</span>
          <input
            type="number" min={0} max={100} value={scoreMax}
            onChange={(e) => setScoreMax(+e.target.value)}
            className="w-14 border rounded px-1.5 py-1 text-sm dark:bg-slate-800 dark:border-slate-600"
          />
        </div>
        {showExport && (
          <button
            onClick={exportCsv}
            className="ml-auto flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-3 py-1.5 text-sm font-medium"
          >
            <Download size={14} /> Export CSV
          </button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => (
                  <th
                    key={h.id}
                    onClick={h.column.getToggleSortingHandler()}
                    className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wide cursor-pointer select-none whitespace-nowrap"
                  >
                    <span className="flex items-center gap-1">
                      {flexRender(h.column.columnDef.header, h.getContext())}
                      {h.column.getIsSorted() === 'asc' ? (
                        <ChevronUp size={12} />
                      ) : h.column.getIsSorted() === 'desc' ? (
                        <ChevronDown size={12} />
                      ) : (
                        h.column.getCanSort() && <ChevronsUpDown size={12} className="opacity-30" />
                      )}
                    </span>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                onClick={() => onRowClick?.(row.original)}
                className={cn(
                  'hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors',
                  onRowClick && 'cursor-pointer',
                  row.original.Risk_Level === 'Critical' && 'bg-red-50/40 dark:bg-red-900/10'
                )}
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400">No containers match the current filters.</div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>
          Showing {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}–
          {Math.min(
            (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
            filtered.length
          )}{' '}
          of {filtered.length}
        </span>
        <div className="flex gap-1">
          {[...Array(Math.min(table.getPageCount(), 7))].map((_, i) => (
            <button
              key={i}
              onClick={() => table.setPageIndex(i)}
              className={cn(
                'px-2.5 py-1 rounded',
                table.getState().pagination.pageIndex === i
                  ? 'bg-blue-600 text-white'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-700'
              )}
            >
              {i + 1}
            </button>
          ))}
          {table.getPageCount() > 7 && <span className="px-1">…</span>}
        </div>
      </div>
    </div>
  );
}
