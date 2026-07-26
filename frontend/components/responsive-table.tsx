/**
 * -------------------------------------------------------
 * File: responsive-table.tsx
 *
 * Purpose:
 * Generic data table renderer adapting layout automatically to screen widths.
 *
 * Responsibilities:
 * - Desktop: Render traditional structured tabular `<table />` elements with sortable headers
 * - Mobile: Collapse rows into stacked card-based layouts for easier reading
 * - Bind standard sort interactions via state hooks
 * -------------------------------------------------------
 */
'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface ResponsiveTableProps<T extends { id: string }> {
  data: T[];
  columns: Array<{ key: keyof T; label: string; sortable?: boolean }>;
}

export function ResponsiveTable<T extends { id: string }>({ data, columns }: ResponsiveTableProps<T>) {
  const [sortField, setSortField] = useState<keyof T>('createdAt' as keyof T);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  return (
    <div className="overflow-x-auto rounded-md border">
      {/* Desktop table */}
      <table className="w-full caption-bottom text-sm">
        <thead>
          <tr className="[&_th]:border-b [&_th]:bg-muted/50">
            {columns.map((col) => (
              <th key={String(col.key)} className={`h-12 px-4 text-left align-middle font-medium text-[var(--foreground)] ${col.sortable ? 'cursor-pointer select-none hover:bg-accent' : ''}`}>
                {col.sortable && col.key === sortField ? (
                  <span className="flex items-center gap-1">
                    {sortDirection === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    {String(col.label)}
                  </span>
                ) : (
                  col.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&_td]:border-b">
          {data.map((row) => (
            <tr key={String(row.id)} className="hover:bg-muted/50 transition-colors [&_a]:text-primary">
              {columns.map((col) => (
                <td key={`${String(col.key)}-${row.id}`} className="p-4 align-middle [&:has([href=*_])]:underline [&:has([href=*_])]:no-underline">
                  {String(row[col.key] || '')}
                </td>
              ))}
            </tr>
          ))}

          {/* Empty state */}
          {data.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="p-4 text-center text-muted-foreground">No records found</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Mobile card view */}
      <div className="lg:hidden space-y-3 p-2">
        {data.map((row) => (
          <div key={String(row.id)} className="flex flex-col gap-1 rounded-md border p-4 bg-card shadow-sm">
            {columns.map((col) => (
              <div key={`${String(col.key)}-${row.id}`} className="text-sm">
                <span className="font-medium text-muted-foreground">{col.label}:</span>{' '}
                <span>{String(row[col.key] || '')}</span>
              </div>
            ))}
          </div>
        ))}

        {data.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-4">No records found</p>
        )}
      </div>
    </div>
  );
}

export default ResponsiveTable;
