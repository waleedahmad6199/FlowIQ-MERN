/**
 * -------------------------------------------------------
 * File: use-debounce.ts
 *
 * Purpose:
 * Custom React hook for debouncing rapidly changing values (e.g., search inputs).
 *
 * Responsibilities:
 * - Delay the propagation of a state update by a specified timeout
 * - Clean up existing timeouts if the value changes again before execution
 * -------------------------------------------------------
 */
import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delay?: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay || 500);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
