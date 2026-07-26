/**
 * -------------------------------------------------------
 * File: kanban/column.tsx
 *
 * Purpose:
 * Renders a single vertical column lane within a Kanban board.
 *
 * Responsibilities:
 * - Display column title and a drag handle (GripVertical)
 * - Map over and render `TaskCard` components for assigned tasks
 * - Provide a placeholder "Add Task" button at the bottom of the column
 * -------------------------------------------------------
 */
import { Task, Column } from '@/types';
import { Button } from '../ui/button';
import { Card, CardHeader, CardTitle } from '../ui/card';
import { GripVertical, Plus, MoreHorizontal } from 'lucide-react';

interface ColumnComponentProps {
  column: Column;
  taskId?: string | null;
}

export function KanbanColumn({ column }: ColumnComponentProps) {
  return (
    <div className="flex-shrink-0 w-[280px] flex flex-col h-full">
      <Card className="mb-3">
        <CardHeader className="flex items-center p-4 pb-2 space-y-1">
          <Button variant="ghost" size="icon" className="h-6 w-6"><GripVertical className="h-4 w-4" /></Button>
          <CardTitle className="text-sm font-semibold">{column.name}</CardTitle>
        </CardHeader>
      </Card>

      <div className="flex-1 space-y-2 min-h-[50px]">
        {column.tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}

        <button className="w-full py-3 rounded-md border-2 border-dashed border-muted hover:border-primary/50 flex items-center justify-center text-muted-foreground hover:text-primary transition-colors">
          <Plus className="h-4 w-4 mr-1" /> Add Task
        </button>
      </div>
    </div>
  );
}

function TaskCard({ task }: { task: Task }) {
  return (
    <Card className="p-3 cursor-pointer hover:shadow-md transition-shadow">
      <h4 className="font-medium text-sm mb-1 line-clamp-2">{task.name}</h4>
      <p className="text-xs text-muted-foreground">{task.description || 'No description'}</p>
      <div className="flex items-center gap-2 mt-2">
        {(() => {
          const colors: Record<string, string> = {
            urgent: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
            high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
            medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
            low: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
          };
          return <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${colors[task.priority]}`}>{task.priority}</span>;
        })()}
      </div>
    </Card>
  );
}

export default KanbanColumn;
