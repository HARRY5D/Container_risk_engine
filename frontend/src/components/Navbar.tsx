'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Shield, LayoutDashboard, Search, Layers, Moon, Sun } from 'lucide-react';

const links = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/predict',   label: 'Analyze',   icon: Search },
  { href: '/batch',     label: 'Batch',     icon: Layers },
];

export default function Navbar({ dark, onToggleDark }: { dark: boolean; onToggleDark: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="sticky top-0 z-50 flex items-center gap-6 px-6 py-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200 dark:border-slate-700 shadow-sm">
      <Link href="/dashboard" className="flex items-center gap-2 font-bold text-slate-900 dark:text-white mr-4">
        <Shield className="text-blue-600" size={22} />
        <span className="tracking-tight">SmartContainer</span>
        <span className="text-xs font-normal text-slate-400 ml-1 hidden sm:inline">Risk Engine</span>
      </Link>

      {links.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            'flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg transition-colors',
            pathname.startsWith(href)
              ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          )}
        >
          <Icon size={15} />
          {label}
        </Link>
      ))}

      <button
        onClick={onToggleDark}
        className="ml-auto p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
        title="Toggle dark mode"
      >
        {dark ? <Sun size={17} /> : <Moon size={17} />}
      </button>
    </nav>
  );
}
