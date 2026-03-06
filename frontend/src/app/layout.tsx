'use client';
import './globals.css';
import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Navbar from '@/components/Navbar';

const queryClient = new QueryClient();

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('theme');
    if (stored === 'dark') setDark(true);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>SmartContainer Risk Engine</title>
        <meta name="description" content="AI-powered container shipment risk intelligence" />
      </head>
      <body>
        <QueryClientProvider client={queryClient}>
          <Navbar dark={dark} onToggleDark={() => setDark((d) => !d)} />
          <main className="min-h-screen">{children}</main>
        </QueryClientProvider>
      </body>
    </html>
  );
}
