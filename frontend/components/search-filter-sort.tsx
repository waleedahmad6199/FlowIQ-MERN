/**
 * -------------------------------------------------------
 * File: search-filter-sort.tsx
 *
 * Purpose:
 * Unified toolbar interface combining search inputs and filter/sort dropdowns.
 *
 * Responsibilities:
 * - Accept user query text and dispatch search callbacks
 * - Present dropdown menus (`Select`) for narrowing down lists (e.g. Status, Priority)
 * - Expose export functionalities visually
 * -------------------------------------------------------
 */
'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from './select';

interface SearchFilterSortProps {
  onSearch?: (query: string) => void;
  defaultQuery?: string;
}

export function SearchFilterSort({ onSearch, defaultQuery = '' }: SearchFilterSortProps) {
  const [query, setQuery] = useState(defaultQuery);

  return (
    <div className="flex items-center gap-3">
      {/* Search */}
      <div className="relative w-[200px] lg:w-[300px]">
        <Input placeholder="Search tasks..." value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') onSearch?.(query); }} />
      </div>

      {/* Filters */}
      <Select>
        <SelectTrigger className="w-[140px]"><SelectValue placeholder="All statuses" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Statuses</SelectItem>
          <SelectItem value="todo">To Do</SelectItem>
          <SelectItem value="in_progress">In Progress</SelectItem>
          <SelectItem value="review">Review</SelectItem>
          <SelectItem value="done">Done</SelectItem>
        </SelectContent>
      </Select>

      {/* Sort */}
      <Select>
        <SelectTrigger className="w-[160px]"><SelectValue placeholder="Sort by" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="created-desc">Recently Created</SelectItem>
          <SelectItem value="due-date-asc">Due Date (Earliest)</SelectItem>
          <SelectItem value="priority-desc">Priority (High to Low)</SelectItem>
          <SelectItem value="title-asc">Name (A-Z)</SelectItem>
        </SelectContent>
      </Select>

      {/* Export */}
      <Button variant="outline" size="sm"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path fill="currentColor" d="M14.5 1H1v13l5-4 5 4V1h3.5zm-6.87 9.12L7.94 12l-.94-.8a.5.5 0 0 0-.708.708l1.17 1.04A.5.5 0 0 0 7.66 14h.68a.5.5 0 0 0 .37-.92zM2 1v1h1V1H2zm1 1a.5.5 0 0 0-.5.5V2H2v-1z"/></svg> Export</Button>
    </div>
  );
}

export default SearchFilterSort;
