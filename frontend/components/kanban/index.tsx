/**
 * -------------------------------------------------------
 * File: kanban/index.tsx
 *
 * Purpose:
 * Top-level container component for rendering a visual Kanban board layout.
 *
 * Responsibilities:
 * - Wrap and render multiple `KanbanColumn` instances horizontally
 * - Manage drag-and-drop state globally across columns (HTML5 Drag and Drop API)
 * - Provide board-level actions (e.g. Add Column, Board Settings)
 * -------------------------------------------------------
 */
'use client';

import { useState, useCallback } from 'react';
import { KanbanColumn } from './column';
import { Board, Column, Task } from '@/types';
import { X, GripVertical, Plus, MoreHorizontal } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Button } from '../ui/button';

interface KanbanBoardProps {
  board: Board;
}

type DragState = {
  type: 'column' | 'task';
  id: string;
};

export function KanbanBoard({ board }: KanbanBoardProps) {
  const [draggedItem, setDraggedItem] = useState<DragState | null>(null);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  const handleDragStart = useCallback((e: React.DragEvent, type: DragState['type'], id: string) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ type, id }));
    e.dataTransfer.effectAllowed = 'move';
    setDraggedItem({ type, id });
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  return (
    <div className="h-[calc(100vh-8rem)] overflow-x-auto">
      {/* Board Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">{board.name}</h1>
        </div>

        {/* Board Actions */}
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm"><Plus className="h-4 w-4 mr-1" /> Add Column</Button>
          <Button variant="ghost" size="icon"><MoreHorizontal className="h-5 w-5" /></Button>
        </div>
      </div>

      {/* Columns */}
      <div className="flex items-start gap-3 h-full">
        {board.columns.map((column) => (
          <KanbanColumn key={column.id} column={column} />
        ))}
      </div>
    </div>
  );
}

export default KanbanBoard;
