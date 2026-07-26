'use client';

import { useState, useCallback } from 'react';

/**
 * -------------------------------------------------------
 * File: use-pagination.ts
 *
 * Purpose:
 * Custom React hook managing generic pagination logic safely.
 *
 * Responsibilities:
 * - Maintain local state for current page index (1-based)
 * - Clamp page navigation within valid [1, totalPages] bounds
 * - Expose an optional `onPageChange` callback for parent components
 * -------------------------------------------------------
 *
 * @param initialPage  Starting page (1-based, default 1)
 * @param totalPages   Total pages available (used to clamp upper bound)
 * @param onPageChange Optional callback fired after page changes
 *
 * @returns [currentPage, goToPage]
 */
export function usePagination(
  initialPage = 1,
  totalPages = 1,
  onPageChange?: (page: number) => void,
): [number, (page: number) => void] {
  const [currentPage, setCurrentPage] = useState(initialPage);

  const goToPage = useCallback(
    (page: number) => {
      const clamped = Math.max(1, Math.min(page, totalPages));
      setCurrentPage(clamped);
      onPageChange?.(clamped);
    },
    [totalPages, onPageChange],
  );

  return [currentPage, goToPage];
}
