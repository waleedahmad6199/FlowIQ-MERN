/**
 * -------------------------------------------------------
 * File: use-toast.ts
 *
 * Purpose:
 * Custom React hook for managing application-wide toast notifications.
 *
 * Responsibilities:
 * - Maintain an array of active toasts
 * - Provide functions to add and remove toasts imperatively
 * - Automatically expire toasts after a configured duration
 * -------------------------------------------------------
 */
'use client';

import { useState, useCallback } from 'react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  id: string;
  title: string;
  message?: string;
  type: ToastType;
  duration?: number;
}

const TOAST_DURATION = 4000;

export function useToast(): { toasts: Toast[]; addToast: (t: Omit<Toast, 'id'>) => void; removeToast: (id: string) => void } {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = Date.now().toString() + Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { ...t, id }]);
    const duration = t.duration !== undefined && t.duration > 0 ? t.duration : TOAST_DURATION;
    setTimeout(() => removeToast(id), duration);
  }, [removeToast]);

  return { toasts, addToast, removeToast };
}
