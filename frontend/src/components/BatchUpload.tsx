'use client';
import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ContainerInput } from '@/types/container';
import Papa from 'papaparse';

interface Props {
  onParsed: (rows: ContainerInput[], fileName: string) => void;
  fileName?: string;
  onClear?: () => void;
}

export default function BatchUpload({ onParsed, fileName, onClear }: Props) {
  const onDrop = useCallback(
    (accepted: File[]) => {
      const file = accepted[0];
      if (!file) return;
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true,
        complete(res) {
          onParsed(res.data as ContainerInput[], file.name);
        },
      });
    },
    [onParsed]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    maxFiles: 1,
  });

  if (fileName) {
    return (
      <div className="flex items-center gap-3 border border-emerald-400/50 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg px-4 py-3">
        <FileText size={20} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span className="text-sm font-medium text-emerald-800 dark:text-emerald-200 flex-1 truncate">{fileName}</span>
        <button onClick={onClear} className="text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 transition-colors shrink-0">
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={cn(
        'border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors',
        isDragActive
          ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20'
          : 'border-slate-200 dark:border-slate-600 hover:border-blue-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
      )}
    >
      <input {...getInputProps()} />
      <Upload size={32} className="mx-auto text-slate-300 mb-3" />
      <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
        {isDragActive ? 'Drop the CSV here' : 'Drop a CSV file here, or click to browse'}
      </p>
      <p className="text-xs text-slate-400 mt-1">
        Expected columns: Container_ID, Declaration_Date, Declaration_Time, Trade_Regime, Origin_Country,
        Destination_Country, Destination_Port, HS_Code, Importer_ID, Exporter_ID, Declared_Value,
        Declared_Weight, Measured_Weight, Shipping_Line, Dwell_Time_Hours
      </p>
    </div>
  );
}
