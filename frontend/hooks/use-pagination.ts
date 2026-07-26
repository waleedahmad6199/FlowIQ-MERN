/**
 * -------------------------------------------------------
 * File: use-pagination.ts
 *
 * Purpose:
 * Custom React hook to simplify pagination state management.
 *
 * Responsibilities:
 * - Manage the current active page counter
 * - Clamp page requests between 1 and the provided total maximum
 * - Trigger external callbacks on valid page changes
 * -------------------------------------------------------
 */
'use client';

import { useState, useCallback } from 'react';

/**
 * usePagination — simple page-state hook.
 *
 * @param initialPage  - 1-based starting page
 * @param totalPages   - total number of pages (used to clamp navigation)
 * @param onPageChange - optional callback fired when page changes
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
