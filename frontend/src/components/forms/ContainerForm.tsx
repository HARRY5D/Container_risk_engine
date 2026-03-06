'use client';
import React from 'react';
import { useForm } from 'react-hook-form';
import type { ContainerInput } from '@/types/container';
import { cn } from '@/lib/utils';

const TRADE_REGIMES = ['Import', 'Export', 'Transit'];

const FIELDS: Array<{
  name: keyof ContainerInput;
  label: string;
  type: 'text' | 'number' | 'date' | 'time' | 'select';
  options?: string[];
  placeholder?: string;
}> = [
  { name: 'Container_ID',       label: 'Container ID',         type: 'text',   placeholder: 'CNT001' },
  { name: 'Declaration_Date',   label: 'Declaration Date',     type: 'date' },
  { name: 'Declaration_Time',   label: 'Declaration Time',     type: 'time' },
  { name: 'Trade_Regime',       label: 'Trade Regime',         type: 'select', options: TRADE_REGIMES },
  { name: 'Origin_Country',     label: 'Origin Country',       type: 'text',   placeholder: 'CN' },
  { name: 'Destination_Country',label: 'Destination Country',  type: 'text',   placeholder: 'IN' },
  { name: 'Destination_Port',   label: 'Destination Port',     type: 'text',   placeholder: 'JNPT' },
  { name: 'HS_Code',            label: 'HS Code',              type: 'text',   placeholder: '8471' },
  { name: 'Importer_ID',        label: 'Importer ID',          type: 'text',   placeholder: 'IMP001' },
  { name: 'Exporter_ID',        label: 'Exporter ID',          type: 'text',   placeholder: 'EXP001' },
  { name: 'Declared_Value',     label: 'Declared Value (USD)', type: 'number', placeholder: '15000' },
  { name: 'Declared_Weight',    label: 'Declared Weight (kg)', type: 'number', placeholder: '500' },
  { name: 'Measured_Weight',    label: 'Measured Weight (kg)', type: 'number', placeholder: '520' },
  { name: 'Shipping_Line',      label: 'Shipping Line',        type: 'text',   placeholder: 'Maersk' },
  { name: 'Dwell_Time_Hours',   label: 'Dwell Time (hours)',   type: 'number', placeholder: '48' },
];

interface Props {
  onSubmit: (data: ContainerInput) => void;
  loading?: boolean;
}

const inputClass =
  'w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-slate-800 dark:border-slate-600 dark:text-white';

export default function ContainerForm({ onSubmit, loading }: Props) {
  const { register, handleSubmit, formState: { errors } } = useForm<ContainerInput>({
    defaultValues: {
      Declaration_Date: new Date().toISOString().split('T')[0],
      Declaration_Time: '12:00',
      Trade_Regime: 'Import',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {FIELDS.map(({ name, label, type, options, placeholder }) => (
          <div key={name}>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wide">
              {label}
            </label>
            {type === 'select' ? (
              <select {...register(name, { required: true })} className={inputClass}>
                {options!.map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : (
              <input
                {...register(name, {
                  required: true,
                  valueAsNumber: type === 'number',
                })}
                type={type}
                placeholder={placeholder}
                className={cn(inputClass, errors[name] && 'border-critical ring-1 ring-critical/30')}
              />
            )}
            {errors[name] && <p className="text-xs text-critical mt-0.5">Required</p>}
          </div>
        ))}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            Analyzing…
          </>
        ) : (
          'Analyze Container'
        )}
      </button>
    </form>
  );
}
