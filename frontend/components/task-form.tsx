/**
 * -------------------------------------------------------
 * File: task-form.tsx
 *
 * Purpose:
 * Form component specifically for creating or editing Kanban tasks.
 *
 * Responsibilities:
 * - Collect task metadata (title, description, priority)
 * - Bind to `taskService.create` to dispatch the creation request
 * - Handle loading states and clear inputs upon successful submission
 * -------------------------------------------------------
 */
'use client';

import { useState, useCallback } from 'react';
import { taskService } from '@/services/api-tasks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';

interface TaskFormProps {
  projectId: string;
}

export function TaskForm({ projectId }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [loading, setLoading] = useState(false);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    try {
      await taskService.create({ name: title.trim(), description, project: projectId, priority });
      setTitle('');
      setDescription('');
      setPriority('medium');
    } catch (err) {
      console.error('Failed to create task', err);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  return (
    <Card>
      <CardContent className="pt-4">
        <form onSubmit={handleSubmit} className="space-y-3">
          <Input placeholder="Task title" value={title} onChange={(e) => setTitle(e.target.value)} required disabled={loading} />
          <Textarea placeholder="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as any)}
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
          <Button type="submit" disabled={loading || !title.trim()} className="w-full">
            {loading ? 'Creating...' : 'Create Task'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default TaskForm;
