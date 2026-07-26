/**
 * -------------------------------------------------------
 * File: responsive-kanban.tsx
 *
 * Purpose:
 * Container component that switches Kanban board display modes based on screen width.
 *
 * Responsibilities:
 * - Render full multi-column horizontal board layout on desktop resolutions
 * - Fall back to a vertically-scrolling collapsible task list on mobile devices
 * -------------------------------------------------------
 */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface ResponsiveKanbanProps {
  title?: string;
}

export function ResponsiveKanban({ title = 'Task Board' }: ResponsiveKanbanProps) {
  const [isBoardOpen, setIsBoardOpen] = useState(true);

  return (
    <div>
      {/* Desktop: Full board */}
      <div className="hidden lg:block">
        <h2 className="text-xl font-semibold mb-4">{title}</h2>
        {/* Kanban columns would render here */}
        <p className="text-sm text-muted-foreground py-8 border-2 border-dashed rounded-md">Kanban board - tasks and columns</p>
      </div>

      {/* Mobile: Compact view or drawer */}
      <div className="lg:hidden">
        <Button onClick={() => setIsBoardOpen(!isBoardOpen)}>
          {isBoardOpen ? 'Collapse Board' : 'Expand Board'}
        </Button>

        {isBoardOpen && (
          <div className="mt-4 space-y-2 overflow-auto max-h-[60vh]">
            {/* Mobile task list would render here */}
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-md border bg-card shadow-sm">
                <span className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-medium text-primary">{i}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">Task {i}</p>
                  <p className="text-xs text-muted-foreground">Priority: Medium</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ResponsiveKanban;
