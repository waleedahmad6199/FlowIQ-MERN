/**
 * -------------------------------------------------------
 * File: use-sort.ts
 *
 * Purpose:
 * Custom React hook for managing table/list sorting state.
 *
 * Responsibilities:
 * - Maintain the active sort field and its direction (asc/desc)
 * - Expose functions to toggle the sort direction or change the sort field
 * -------------------------------------------------------
 */
import { useState, useCallback } from 'react';

export function useSort<T extends { id: string; createdAt?: string | null }>(
  initialField = 'createdAt',
): { field: keyof T; order: 'asc' | 'desc'; setField: (f: keyof T) => void; toggleOrder: () => void } {
  const [field, setField] = useState<keyof T>(initialField as keyof T);
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');

  const setSortField = useCallback((f: keyof T) => {
    if (field === f) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setField(f);
      setOrder('asc');
    }
  }, [field, order]);

  const toggleOrder = useCallback(() => {
    if (field !== initialField) return;
    setOrder(order === 'asc' ? 'desc' : 'asc');
  }, [field, order, initialField]);

  return { field, order, setField: setSortField, toggleOrder };
}
