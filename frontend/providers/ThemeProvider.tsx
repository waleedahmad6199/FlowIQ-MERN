/**
 * -------------------------------------------------------
 * File: ThemeProvider.tsx
 *
 * Purpose:
 * Global layout wrapper enabling theme switching across the UI.
 *
 * Responsibilities:
 * - Detect OS level preference changes (prefers-color-scheme)
 * - Bind UI state directly to root element HTML classes for Tailwind Dark Mode
 * -------------------------------------------------------
 */
'use client';

import { useEffect } from 'react';
import { useUIStore } from '@/store/ui-store';

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const isDarkMode = useUIStore((s) => s.isDarkMode);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      useUIStore.getState().setIsDarkMode(e.matches);
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return <>{children}</>;
}
