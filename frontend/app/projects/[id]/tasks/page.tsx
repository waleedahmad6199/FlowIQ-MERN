'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { taskService } from '@/services/api-tasks';
import { TaskForm } from '@/components/task-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Search, Loader2, Sparkles } from 'lucide-react';
import type { Task } from '@/types';

export default function ProjectsTasksPage() {
  const params = useParams();
  const id = params.id as string;

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);

  const [showGenerate, setShowGenerate] = useState(false);
  const [generateDescription, setGenerateDescription] = useState('');
  const [generating, setGenerating] = useState(false);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await taskService.list(id);
      if (res.success && res.data) {
        setTasks(res.data.data);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) {
      setFilteredTasks(tasks);
      return;
    }
    setFilteredTasks(
      tasks.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          (t.description && t.description.toLowerCase().includes(q)),
      ),
    );
  }, [searchQuery, tasks]);

  const handleGenerateTasks = async () => {
    if (!generateDescription.trim()) return;
    setGenerating(true);
    try {
      const res = await taskService.generate(generateDescription.trim(), id);
      if (res.success) {
        setShowGenerate(false);
        setGenerateDescription('');
        fetchTasks();
      }
    } catch {
      // ignore
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="text-3xl font-bold tracking-tight">Project Tasks</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowGenerate(true)}>
            <Sparkles className="h-4 w-4 mr-1.5" />
            Generate AI Tasks
          </Button>
          <TaskForm projectId={id} />
        </div>
      </div>

      <div className="relative w-full max-w-xl">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search tasks by name or description..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 h-10 bg-background w-full"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : filteredTasks.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-20">
          {searchQuery ? 'No tasks match your search.' : 'No tasks yet. Create one above.'}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTasks.map((task) => (
            <div key={task.id} className="bg-card rounded-lg border p-4 shadow-sm space-y-2">
              <p className="text-sm font-medium">{task.name}</p>
              {task.description && (
                <p className="text-xs text-muted-foreground">{task.description}</p>
              )}
              <div className="flex items-center justify-between pt-2 border-t">
                <span className={`text-xs px-1.5 py-0.5 rounded ${
                  task.priority === 'urgent' ? 'bg-red-100 text-red-700' :
                  task.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                  task.priority === 'medium' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {task.priority}
                </span>
                <span className="text-xs text-muted-foreground capitalize">{task.status.replace('_', ' ')}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={showGenerate} onOpenChange={setShowGenerate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate AI Tasks</DialogTitle>
            <DialogDescription>
              Describe what tasks you need, and AI will generate them for this project.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              placeholder="e.g. Setup CI/CD pipeline, design database schema, implement user authentication..."
              value={generateDescription}
              onChange={(e) => setGenerateDescription(e.target.value)}
              rows={4}
            />
            <Button
              onClick={handleGenerateTasks}
              disabled={generating || !generateDescription.trim()}
              className="w-full"
            >
              {generating ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating...</>
              ) : (
                <><Sparkles className="h-4 w-4 mr-2" /> Generate Tasks</>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
