'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { projectService } from '@/services/api-projects';
import { taskService } from '@/services/api-tasks';
import { projectCommentService } from '@/services/api-project-comments';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { fileService } from '@/services/api-file-uploads';
import type { Project, Task, WorkspaceFile, Comment } from '@/types';
import socketService from '@/services/socket';
import { useAuthStore } from '@/store/auth-store';
import { useConfirm } from '@/hooks/use-confirm';
import { File, Download, Trash2, Upload, MessageCircle, Send, Sparkles, Loader2, ArrowUp, ArrowDown, ListOrdered } from 'lucide-react';

interface MemberItem {
  userId: string;
  name: string;
  email: string;
}

const STATUS_COLUMNS = [
  { key: 'todo', label: 'Started', color: 'bg-blue-500/10 border-blue-500/30' },
  { key: 'in_progress', label: 'Pending', color: 'bg-yellow-500/10 border-yellow-500/30' },
  { key: 'review', label: 'Ongoing', color: 'bg-purple-500/10 border-purple-500/30' },
  { key: 'done', label: 'Finished', color: 'bg-green-500/10 border-green-500/30' },
];

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const currentUser = useAuthStore((s) => s.user);
  const { confirm: showConfirm, dialog: confirmDialog } = useConfirm();

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const [members, setMembers] = useState<MemberItem[]>([]);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [newTaskStatus, setNewTaskStatus] = useState('todo');
  const [newTaskAssignees, setNewTaskAssignees] = useState<string[]>([]);
  const [creatingTask, setCreatingTask] = useState(false);

  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTaskName, setEditTaskName] = useState('');
  const [editTaskDesc, setEditTaskDesc] = useState('');
  const [editTaskAssignees, setEditTaskAssignees] = useState<string[]>([]);
  const [savingTask, setSavingTask] = useState(false);
  const [addDepTaskId, setAddDepTaskId] = useState('');
  const [addingDep, setAddingDep] = useState(false);

  const [files, setFiles] = useState<WorkspaceFile[]>([]);
  const [uploadingFile, setUploadingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [taskComments, setTaskComments] = useState<Comment[]>([]);
  const [taskCommentInput, setTaskCommentInput] = useState('');
  const [sendingComment, setSendingComment] = useState(false);

  const [projectComments, setProjectComments] = useState<Comment[]>([]);
  const [projectCommentInput, setProjectCommentInput] = useState('');
  const [sendingProjectComment, setSendingProjectComment] = useState(false);

  const [showGenerate, setShowGenerate] = useState(false);
  const [generateDescription, setGenerateDescription] = useState('');
  const [generating, setGenerating] = useState(false);

  const [draggedTask, setDraggedTask] = useState<string | null>(null);
  const [positionInput, setPositionInput] = useState<{ taskId: string; value: string } | null>(null);

  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');

  useEffect(() => {
    const saved = localStorage.getItem('flowiq_task_viewMode');
    if (saved === 'list' || saved === 'board') setViewMode(saved);
  }, []);

  const handleViewModeChange = (mode: 'board' | 'list') => {
    setViewMode(mode);
    localStorage.setItem('flowiq_task_viewMode', mode);
  };

  const handleGenerateTasks = async () => {
    if (!generateDescription.trim()) return;
    setGenerating(true);
    try {
      const res = await taskService.generate(generateDescription.trim(), id);
      if (res.success) {
        setShowGenerate(false);
        setGenerateDescription('');
        const taskRes = await taskService.list(id);
        if (taskRes.success && taskRes.data) {
          setTasks(taskRes.data.data);
        }
      }
    } catch {
      // ignore
    } finally {
      setGenerating(false);
    }
  };

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      projectService.get(id),
      taskService.list(id),
      projectService.getMembers(id),
      fileService.listProjectFiles(id),
      projectCommentService.list(id),
    ])
      .then(([projRes, taskRes, memRes, filesRes, pcRes]) => {
        if (projRes.success && projRes.data) {
          setProject(projRes.data as Project);
          setEditName(projRes.data.name);
          setEditDescription(projRes.data.description || '');
        } else {
          setError(projRes.error || 'Failed to load project');
        }
        if (taskRes.success && taskRes.data) {
          setTasks(taskRes.data.data);
        }
        if (memRes.success && memRes.data) {
          setMembers(memRes.data);
        }
        if (filesRes.success && filesRes.data) {
          setFiles(filesRes.data);
        }
        if (pcRes.success && pcRes.data) {
          setProjectComments(pcRes.data);
        }
      })
      .catch((err) => setError(err?.message || 'Failed to load'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [id]);

  useEffect(() => {
    socketService.connect().then(() => {
      socketService.joinProject(id);
    }).catch(() => {});

    const unsubCreated = socketService.onTaskCreated((task: any) => {
      setTasks((prev) => prev.some((t) => t.id === task.id) ? prev : [...prev, task as Task]);
    });

    const unsubUpdated = socketService.onTaskUpdated((task: any) => {
      setTasks((prev) => prev.map((t) => t.id === task.id ? { ...t, ...task } : t));
    });

    const unsubDeleted = socketService.onTaskDeleted(({ taskId }: any) => {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    });

    const unsubFileUploaded = socketService.onProjectFileUploaded((file: WorkspaceFile) => {
      setFiles((prev) => prev.some((f) => f.id === file.id) ? prev : [file, ...prev]);
    });

    const unsubFileDeleted = socketService.onProjectFileDeleted(({ fileId }: { fileId: string }) => {
      setFiles((prev) => prev.filter((f) => f.id !== fileId));
    });

    const unsubProjectComment = socketService.onProjectCommentAdded((comment: Comment) => {
      setProjectComments((prev) => prev.some((c) => c.id === comment.id) ? prev : [comment, ...prev]);
    });

    return () => {
      unsubCreated();
      unsubUpdated();
      unsubDeleted();
      unsubFileUploaded?.();
      unsubFileDeleted?.();
      unsubProjectComment?.();
      socketService.leaveProject(id);
    };
  }, [id]);

  const loadTaskComments = async (taskId: string) => {
    try {
      const res = await taskService.getComments(taskId);
      if (res.success && res.data) {
        setTaskComments(res.data);
      }
    } catch {}
  };

  const handleEditClick = (task: Task) => {
    setEditingTask(task);
    setEditTaskName(task.name);
    setEditTaskDesc(task.description);
    setEditTaskAssignees(task.assignees || []);
    setAddDepTaskId('');
    loadTaskComments(task.id);
  };

  const handleAddDependency = async () => {
    if (!editingTask || !addDepTaskId) return;
    setAddingDep(true);
    try {
      const res = await taskService.addDependency(editingTask.id, addDepTaskId);
      if (res.success && res.data) {
        setTasks((prev) => prev.map((t) => t.id === editingTask.id ? (res.data as Task) : t));
        setEditingTask(res.data as Task);
        setAddDepTaskId('');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to add dependency');
    } finally {
      setAddingDep(false);
    }
  };

  const handleRemoveDependency = async (depId: string) => {
    if (!editingTask) return;
    try {
      const res = await taskService.removeDependency(editingTask.id, depId);
      if (res.success && res.data) {
        setTasks((prev) => prev.map((t) => t.id === editingTask.id ? (res.data as Task) : t));
        setEditingTask(res.data as Task);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to remove dependency');
    }
  };

  const handleAddTaskComment = async () => {
    if (!taskCommentInput.trim() || !editingTask) return;
    setSendingComment(true);
    try {
      const res = await taskService.addComment(editingTask.id, taskCommentInput.trim());
      if (res.success && res.data) {
        setTaskComments((prev) => [...prev, res.data as Comment]);
        setTaskCommentInput('');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to add comment');
    } finally {
      setSendingComment(false);
    }
  };

  const handleAddProjectComment = async () => {
    if (!projectCommentInput.trim()) return;
    setSendingProjectComment(true);
    try {
      const res = await projectCommentService.add(id, projectCommentInput.trim());
      if (res.success) {
        setProjectCommentInput('');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to add comment');
    } finally {
      setSendingProjectComment(false);
    }
  };

  const handleSave = async () => {
    if (!editName.trim()) return;
    setSaving(true);
    try {
      await projectService.update(id, { name: editName.trim(), description: editDescription });
      setProject((prev) => prev ? { ...prev, name: editName.trim(), description: editDescription } : prev);
      setEditing(false);
    } catch (err: any) {
      setError(err?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const ok = await showConfirm({ title: 'Delete project', message: 'Delete this project? This cannot be undone.', confirmLabel: 'Delete', variant: 'destructive' });
    if (!ok) return;
    try {
      await projectService.delete(id);
      router.push('/projects');
    } catch (err: any) {
      setError(err?.message || 'Failed to delete');
    }
  };

  const handleCreateTask = async () => {
    if (!newTaskTitle.trim()) return;
    setCreatingTask(true);
    try {
      const res = await taskService.create({
        name: newTaskTitle.trim(),
        description: newTaskDesc,
        project: id,
        priority: newTaskPriority,
        status: newTaskStatus,
        assignees: newTaskAssignees,
      });
      if (res.success && res.data) {
        setTasks((prev) => prev.some((t) => t.id === (res.data as Task).id) ? prev : [...prev, res.data as Task]);
        setNewTaskTitle('');
        setNewTaskDesc('');
        setNewTaskPriority('medium');
        setNewTaskStatus('todo');
        setNewTaskAssignees([]);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to create task');
    } finally {
      setCreatingTask(false);
    }
  };

  const handleDragStart = (taskId: string) => {
    setDraggedTask(taskId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (status: string, targetIndex: number) => {
    if (!draggedTask) return;
    const dragged = tasks.find((t) => t.id === draggedTask);
    if (!dragged) return;
    
    const isStatusChange = dragged.status !== status;
    
    setTasks((prev) => prev.map((t) => t.id === draggedTask ? { ...t, status: status as any } : t));
    setDraggedTask(null);

    try {
      if (isStatusChange) {
        await taskService.updateStatus(draggedTask, status);
      }
      
      const colTasks = tasks.filter((t) => (t.id === draggedTask ? status : t.status) === status).filter((t) => t.id !== draggedTask);
      const insertAt = Math.min(targetIndex, colTasks.length);
      
      await taskService.reorder(draggedTask, insertAt);
      
      const taskRes = await taskService.list(id);
      if (taskRes.success && taskRes.data) {
        setTasks(taskRes.data.data);
      }
    } catch {}
  };

  const handleMoveTask = async (taskId: string, direction: 'up' | 'down') => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const colTasks = getTasksByStatus(task.status);
    const idx = colTasks.findIndex((t) => t.id === taskId);
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= colTasks.length) return;
    try {
      await taskService.reorder(taskId, targetIdx);
      const taskRes = await taskService.list(id);
      if (taskRes.success && taskRes.data) {
        setTasks(taskRes.data.data);
      }
    } catch {}
  };

  const handleSetPosition = async (taskId: string) => {
    if (!positionInput || positionInput.value === '') return;
    const pos = parseInt(positionInput.value, 10);
    if (isNaN(pos) || pos < 0) return;
    setPositionInput(null);
    try {
      await taskService.reorder(taskId, pos);
      const taskRes = await taskService.list(id);
      if (taskRes.success && taskRes.data) {
        setTasks(taskRes.data.data);
      }
    } catch {}
  };

  const handleSetDelay = async (taskId: string) => {
    try {
      const res = await taskService.setDelay(taskId);
      if (res.success && res.data) {
        setTasks((prev) => prev.map((t) => t.id === taskId ? (res.data as Task) : t));
      }
    } catch {}
  };

  const handleClearDelay = async (taskId: string) => {
    try {
      const res = await taskService.clearDelay(taskId);
      if (res.success && res.data) {
        setTasks((prev) => prev.map((t) => t.id === taskId ? (res.data as Task) : t));
      }
    } catch {}
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    try {
      await taskService.updateStatus(taskId, newStatus);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: newStatus as Task['status'] } : t)));
    } catch (err: any) {
      setError(err?.message || 'Failed to update status');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    const ok = await showConfirm({ title: 'Delete task', message: 'Delete this task?', confirmLabel: 'Delete', variant: 'destructive' });
    if (!ok) return;
    try {
      await taskService.delete(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (err: any) {
      setError(err?.message || 'Failed to delete task');
    }
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    try {
      const res = await fileService.uploadProjectFile(id, file);
      if (!res.success) {
        setError(res.error || 'Failed to upload file');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to upload file');
    } finally {
      setUploadingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteFile = async (fileId: string, fileName: string) => {
    const ok = await showConfirm({ title: 'Delete file', message: `Delete "${fileName}"?`, confirmLabel: 'Delete', variant: 'destructive' });
    if (!ok) return;
    try {
      await fileService.deleteProjectFile(fileId);
    } catch (err: any) {
      setError(err?.message || 'Failed to delete file');
    }
  };

  const handleDownloadFile = async (fileId: string) => {
    try {
      await fileService.downloadFile(fileId, 'projects');
    } catch (err: any) {
      setError(err?.message || 'Failed to download file');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return '🖼';
    if (mimeType.startsWith('video/')) return '🎬';
    if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('tar') || mimeType.includes('7z') || mimeType.includes('gzip')) return '📦';
    if (mimeType.includes('pdf')) return '📄';
    if (mimeType.includes('text') || mimeType.includes('document') || mimeType.includes('sheet') || mimeType.includes('presentation')) return '📝';
    return '📎';
  };

  const handleSaveTask = async () => {
    if (!editingTask || !editTaskName.trim()) return;
    setSavingTask(true);
    try {
      await taskService.update(editingTask.id, { name: editTaskName.trim(), description: editTaskDesc, assignees: editTaskAssignees });
      setTasks((prev) => prev.map((t) => t.id === editingTask.id ? { ...t, name: editTaskName.trim(), description: editTaskDesc, assignees: editTaskAssignees } : t));
      setEditingTask(null);
    } catch (err: any) {
      setError(err?.message || 'Failed to update task');
    } finally {
      setSavingTask(false);
    }
  };

  if (loading) return <div className="p-6 text-center text-muted-foreground">Loading...</div>;
  if (error && !project) return <div className="p-6 text-center text-destructive">{error}</div>;
  if (!project) return <div className="p-6 text-center text-muted-foreground">Project not found.</div>;

  const getTasksByStatus = (status: string) =>
    tasks.filter((t) => t.status === status).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <div className="max-w-6xl mx-auto p-6">
      {error && <div className="mb-4 p-3 rounded-md bg-destructive/10 text-destructive text-sm border border-destructive">{error}</div>}

      <GlassCard className="p-6 mb-6">
        {editing ? (
          <div className="space-y-3">
            <Input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Project name" />
            <Textarea value={editDescription} onChange={(e) => setEditDescription(e.target.value)} placeholder="Description" />
            <div className="flex gap-2">
              <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
              <Button variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">{project.name}</h1>
              {project.description && <p className="text-muted-foreground mt-1">{project.description}</p>}
              <p className="text-xs text-muted-foreground mt-2">Created {new Date(project.createdAt).toLocaleDateString()}</p>
              {project.restricted && (
                <p className="text-xs text-amber-600 mt-1 font-medium">This project is restricted — only the creator can make changes</p>
              )}
            </div>
            <div className="flex gap-2 items-center">
              {currentUser?.id === project.createdBy && (
                <label className="flex items-center gap-1.5 text-xs cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={!!project.restricted}
                    onChange={async () => {
                      try {
                        await projectService.update(id, { restricted: !project.restricted });
                        setProject((prev) => prev ? { ...prev, restricted: !prev.restricted } : prev);
                      } catch {}
                    }}
                    className="rounded"
                  />
                  Restrict
                </label>
              )}
              <Button variant="outline" size="sm" onClick={() => setEditing(true)}>Edit</Button>
              <Button variant="destructive" size="sm" onClick={handleDelete}>Delete</Button>
            </div>
          </div>
        )}
      </GlassCard>

      <div className="mb-6 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button>+ Add Task</Button>
            </DialogTrigger>
            <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Task</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 mt-2">
              <Input placeholder="Task title" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} />
              <Textarea placeholder="Description (optional)" value={newTaskDesc} onChange={(e) => setNewTaskDesc(e.target.value)} />
              <div className="flex gap-2">
                <select
                  value={newTaskPriority}
                  onChange={(e) => setNewTaskPriority(e.target.value as any)}
                  className="flex-1 rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
                <select
                  value={newTaskStatus}
                  onChange={(e) => setNewTaskStatus(e.target.value)}
                  className="flex-1 rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="todo">Started</option>
                  <option value="in_progress">Pending</option>
                  <option value="review">Ongoing</option>
                  <option value="done">Finished</option>
                </select>
              </div>
              {members.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-foreground/80 mb-1.5">Assign to</p>
                  <div className="max-h-40 overflow-y-auto space-y-1 border rounded-md p-2">
                    <label className="flex items-center gap-2 text-sm font-medium cursor-pointer hover:bg-accent rounded px-1 py-0.5 border-b pb-1.5 mb-1">
                      <input
                        type="checkbox"
                        checked={newTaskAssignees.length === members.length}
                        onChange={() => {
                          setNewTaskAssignees((prev) =>
                            prev.length === members.length ? [] : members.map((m) => m.userId)
                          );
                        }}
                        className="rounded"
                      />
                      Group (Everyone)
                    </label>
                    {members.map((m) => {
                      const checked = newTaskAssignees.includes(m.userId);
                      return (
                        <label key={m.userId} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-accent rounded px-1 py-0.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              setNewTaskAssignees((prev) =>
                                checked ? prev.filter((id) => id !== m.userId) : [...prev, m.userId]
                              );
                            }}
                            className="rounded"
                          />
                          {m.name || m.email}
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
              <Button onClick={handleCreateTask} disabled={creatingTask || !newTaskTitle.trim()} className="w-full">
                {creatingTask ? 'Creating...' : 'Create Task'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Button variant="outline" size="sm" onClick={() => setShowGenerate(true)}>
          <Sparkles className="h-4 w-4 mr-1.5" />
          Generate AI Tasks
        </Button>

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

        <Dialog open={!!editingTask} onOpenChange={(open) => { if (!open) setEditingTask(null); }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Task</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 mt-2">
              <Input placeholder="Task name" value={editTaskName} onChange={(e) => setEditTaskName(e.target.value)} />
              <Textarea placeholder="Description" value={editTaskDesc} onChange={(e) => setEditTaskDesc(e.target.value)} />
              {members.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-foreground/80 mb-1.5">Assign to</p>
                  <div className="max-h-40 overflow-y-auto space-y-1 border rounded-md p-2">
                    <label className="flex items-center gap-2 text-sm font-medium cursor-pointer hover:bg-accent rounded px-1 py-0.5 border-b pb-1.5 mb-1">
                      <input
                        type="checkbox"
                        checked={editTaskAssignees.length === members.length}
                        onChange={() => {
                          setEditTaskAssignees((prev) =>
                            prev.length === members.length ? [] : members.map((m) => m.userId)
                          );
                        }}
                        className="rounded"
                      />
                      Group (Everyone)
                    </label>
                    {members.map((m) => {
                      const checked = editTaskAssignees.includes(m.userId);
                      return (
                        <label key={m.userId} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-accent rounded px-1 py-0.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              setEditTaskAssignees((prev) =>
                                checked ? prev.filter((id) => id !== m.userId) : [...prev, m.userId]
                              );
                            }}
                            className="rounded"
                          />
                          {m.name || m.email}
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
              {/* Dates & Delay */}
              <div className="flex gap-2">
                <div className="flex-1">
                  <p className="text-xs font-medium text-foreground/80 mb-1">Start Date</p>
                  <Input
                    type="date"
                    value={editingTask?.startDate ? new Date(editingTask.startDate).toISOString().split('T')[0] : ''}
                    onChange={async (e) => {
                      if (!editingTask) return;
                      const val = e.target.value ? new Date(e.target.value).toISOString() : null;
                      try {
                        const res = await taskService.update(editingTask.id, { startDate: val } as any);
                        if (res.success && res.data) {
                          setTasks((prev) => prev.map((t) => t.id === editingTask.id ? (res.data as Task) : t));
                          setEditingTask(res.data as Task);
                        }
                      } catch {}
                    }}
                    className="text-xs"
                  />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-medium text-foreground/80 mb-1">Due Date</p>
                  <Input
                    type="date"
                    value={editingTask?.dueDate ? new Date(editingTask.dueDate).toISOString().split('T')[0] : ''}
                    onChange={async (e) => {
                      if (!editingTask) return;
                      const val = e.target.value ? new Date(e.target.value).toISOString() : null;
                      try {
                        const res = await taskService.update(editingTask.id, { dueDate: val } as any);
                        if (res.success && res.data) {
                          setTasks((prev) => prev.map((t) => t.id === editingTask.id ? (res.data as Task) : t));
                          setEditingTask(res.data as Task);
                        }
                      } catch {}
                    }}
                    className="text-xs"
                  />
                </div>
              </div>
              {editingTask?.isDelayed && (
                <div className="flex items-center justify-between bg-red-50 border border-red-200 rounded-md px-3 py-2">
                  <div>
                    <p className="text-xs font-medium text-red-700">Task is delayed</p>
                    {editingTask.delayedAt && (
                      <p className="text-[10px] text-red-500">
                        Delayed for {Math.floor((Date.now() - new Date(editingTask.delayedAt).getTime()) / (1000 * 60 * 60 * 24))} days
                      </p>
                    )}
                  </div>
                  <Button size="sm" variant="outline" className="text-red-700 border-red-300 bg-white" onClick={async () => {
                    if (!editingTask) return;
                    try {
                      const res = await taskService.clearDelay(editingTask.id);
                      if (res.success && res.data) {
                        setTasks((prev) => prev.map((t) => t.id === editingTask.id ? (res.data as Task) : t));
                        setEditingTask(res.data as Task);
                      }
                    } catch {}
                  }}>Clear Delay</Button>
                </div>
              )}
              {!editingTask?.isDelayed && (
                <Button size="sm" variant="outline" onClick={async () => {
                  if (!editingTask) return;
                  try {
                    const res = await taskService.setDelay(editingTask.id);
                    if (res.success && res.data) {
                      setTasks((prev) => prev.map((t) => t.id === editingTask.id ? (res.data as Task) : t));
                      setEditingTask(res.data as Task);
                    }
                  } catch {}
                }} className="text-red-500 border-red-200">
                  Mark as Delayed
                </Button>
              )}
              {/* Dependencies */}
              <div>
                <p className="text-xs font-medium text-foreground/80 mb-1.5">Dependencies</p>
                <div className="max-h-32 overflow-y-auto space-y-1 mb-2">
                  {editingTask?.dependencies && editingTask.dependencies.length > 0 ? editingTask.dependencies.map((dep) => {
                    const depTask = tasks.find((t) => t.id === dep.taskId);
                    return (
                      <div key={dep.taskId} className="flex items-center justify-between text-xs bg-muted rounded px-2 py-1">
                        <span>{depTask?.name || dep.taskId.slice(0, 8)} {depTask ? null : <span className="text-muted-foreground">(deleted)</span>}</span>
                        <button onClick={() => handleRemoveDependency(dep.taskId)} className="text-destructive hover:underline">Remove</button>
                      </div>
                    );
                  }) : (
                    <p className="text-xs text-muted-foreground py-1">No dependencies</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <select
                    value={addDepTaskId}
                    onChange={(e) => setAddDepTaskId(e.target.value)}
                    className="flex-1 rounded-md border bg-background px-2 py-1 text-xs"
                  >
                    <option value="">Select task...</option>
                    {tasks.filter((t) => t.id !== editingTask?.id && !editingTask?.dependencies?.some((d) => d.taskId === t.id)).map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                  <Button size="sm" onClick={handleAddDependency} disabled={addingDep || !addDepTaskId}>Add</Button>
                </div>
              </div>
              {/* Task Comments */}
              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <MessageCircle className="h-3.5 w-3.5 text-muted-foreground" />
                  <p className="text-xs font-medium text-foreground/80">Comments ({taskComments.length})</p>
                </div>
                <div className="max-h-40 overflow-y-auto space-y-2 mb-2 border rounded-md p-2">
                  {taskComments.length === 0 && (
                    <p className="text-xs text-muted-foreground text-center py-2">No comments yet</p>
                  )}
                  {taskComments.map((c) => (
                    <div key={c.id} className="text-xs">
                      <span className="font-medium">{(c as any).userName || 'Unknown'}</span>
                      <span className="text-muted-foreground ml-1">{c.content}</span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add a comment..."
                    value={taskCommentInput}
                    onChange={(e) => setTaskCommentInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAddTaskComment(); } }}
                    className="text-sm"
                  />
                  <Button size="sm" onClick={handleAddTaskComment} disabled={sendingComment || !taskCommentInput.trim()}>
                    <Send className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
              <Button onClick={handleSaveTask} disabled={savingTask || !editTaskName.trim()} className="w-full">
                {savingTask ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        
        <div className="flex items-center bg-muted rounded-md p-1">
          <button
            onClick={() => handleViewModeChange('board')}
            className={`px-3 py-1.5 text-sm font-medium rounded-sm transition-colors ${viewMode === 'board' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Board
          </button>
          <button
            onClick={() => handleViewModeChange('list')}
            className={`px-3 py-1.5 text-sm font-medium rounded-sm transition-colors ${viewMode === 'list' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
          >
            List
          </button>
        </div>
      </div>
      </div>

      {viewMode === 'board' ? (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {STATUS_COLUMNS.map((col) => (
          <div key={col.key} className={`rounded-xl border p-4 ${col.color}`}>
            <h3 className="font-semibold text-sm mb-3">{col.label} ({getTasksByStatus(col.key).length})</h3>
            <div 
              className="space-y-2 min-h-[100px] pb-8 h-full" 
              onDragOver={handleDragOver}
              onDrop={(e) => {
                e.preventDefault();
                handleDrop(col.key, getTasksByStatus(col.key).length);
              }}
            >
              {getTasksByStatus(col.key).length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-4 pointer-events-none">No tasks</p>
              )}
              {getTasksByStatus(col.key).map((task, index) => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={() => handleDragStart(task.id)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => { 
                    e.preventDefault(); 
                    e.stopPropagation(); 
                    handleDrop(col.key, index); 
                  }}
                  className={`bg-card rounded-lg border p-3 shadow-sm cursor-grab active:cursor-grabbing ${draggedTask === task.id ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium cursor-pointer hover:text-primary" onClick={() => handleEditClick(task)}>{task.name}</p>
                      <p className="text-xs text-muted-foreground mt-1">{task.description || 'No description'}</p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button onClick={() => handleEditClick(task)} className="text-xs text-muted-foreground hover:text-primary" title="Edit">&hellip;</button>
                      <button onClick={() => handleDeleteTask(task.id)} className="text-xs text-muted-foreground hover:text-destructive" title="Delete">&times;</button>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between mt-2 gap-2">
                    <span className={`text-xs px-1.5 py-0.5 rounded ${
                      task.priority === 'urgent' ? 'bg-red-100 text-red-700' :
                      task.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                      task.priority === 'medium' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {task.priority}
                    </span>
                    {task.assignees && task.assignees.length > 0 && (
                      <div className="flex -space-x-1">
                        {task.assignees.slice(0, 3).map((aid) => {
                          const m = members.find((mm) => mm.userId === aid);
                          const initial = m?.name?.charAt(0)?.toUpperCase() || '?';
                          return (
                            <div key={aid} className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-medium text-primary ring-1 ring-background" title={m?.name || aid}>
                              {initial}
                            </div>
                          );
                        })}
                        {task.assignees.length > 3 && (
                          <div className="h-5 w-5 rounded-full bg-muted flex items-center justify-center text-[10px] text-muted-foreground ring-1 ring-background">
                            +{task.assignees.length - 3}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  {task.dependencies && task.dependencies.length > 0 && (
                    <div className="mt-1.5 text-[10px] text-muted-foreground">
                      <span className="font-medium">Depends on: </span>
                      {task.dependencies.map((d, i) => {
                        const depTask = tasks.find((t) => t.id === d.taskId);
                        return (
                          <span key={d.taskId}>
                            {i > 0 && ', '}
                            <span className="text-amber-600 cursor-pointer hover:underline" onClick={() => {
                              const dep = tasks.find((t) => t.id === d.taskId);
                              if (dep) handleEditClick(dep);
                            }}>{depTask?.name || d.taskId.slice(0, 8)}</span>
                          </span>
                        );
                      })}
                    </div>
                  )}
                  {task.isDelayed && (
                    <div className="mt-1.5 flex items-center gap-1">
                      <span className="text-[10px] font-medium text-red-600 bg-red-100 px-1.5 py-0.5 rounded">Delayed</span>
                      {task.delayedAt && (
                        <span className="text-[10px] text-red-500">
                          {Math.floor((Date.now() - new Date(task.delayedAt).getTime()) / (1000 * 60 * 60 * 24))}d delay
                        </span>
                      )}
                      <button onClick={(e) => { e.stopPropagation(); handleClearDelay(task.id); }} className="text-[10px] text-red-500 hover:underline ml-auto">Clear</button>
                    </div>
                  )}
                  {!task.isDelayed && task.dueDate && (
                    <div className="mt-1.5 flex items-center gap-1">
                      <span className="text-[10px] text-muted-foreground">Due {new Date(task.dueDate).toLocaleDateString()}</span>
                      <button onClick={(e) => { e.stopPropagation(); handleSetDelay(task.id); }} className="text-[10px] text-muted-foreground hover:text-red-500 hover:underline ml-auto">Mark delayed</button>
                    </div>
                  )}
                  <div className="flex items-center gap-1 mt-2">
                    <button onClick={() => handleMoveTask(task.id, 'up')} className="p-0.5 rounded hover:bg-accent text-muted-foreground hover:text-foreground" title="Move up"><ArrowUp className="h-3 w-3" /></button>
                    <button onClick={() => handleMoveTask(task.id, 'down')} className="p-0.5 rounded hover:bg-accent text-muted-foreground hover:text-foreground" title="Move down"><ArrowDown className="h-3 w-3" /></button>
                    <button onClick={() => setPositionInput({ taskId: task.id, value: String(getTasksByStatus(col.key).indexOf(task)) })} className="p-0.5 rounded hover:bg-accent text-muted-foreground hover:text-foreground" title="Set position"><ListOrdered className="h-3 w-3" /></button>
                    <span className="text-[10px] text-muted-foreground ml-auto">#{index + 1}</span>
                  </div>
                  {positionInput?.taskId === task.id && (
                    <div className="flex items-center gap-1 mt-1">
                      <input
                        type="number"
                        min={0}
                        value={positionInput.value}
                        onChange={(e) => setPositionInput({ ...positionInput, value: e.target.value })}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleSetPosition(task.id); }}
                        className="w-16 text-xs rounded border bg-background px-1 py-0.5"
                        autoFocus
                      />
                      <button onClick={() => handleSetPosition(task.id)} className="text-xs text-primary hover:underline">Set</button>
                      <button onClick={() => setPositionInput(null)} className="text-xs text-muted-foreground hover:underline">Cancel</button>
                    </div>
                  )}
                  <select
                    value={task.status}
                    onChange={(e) => handleStatusChange(task.id, e.target.value)}
                    className="w-full mt-2 text-xs rounded border bg-background px-2 py-1"
                  >
                    <option value="todo">Started</option>
                    <option value="in_progress">Pending</option>
                    <option value="review">Ongoing</option>
                    <option value="done">Finished</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      ) : (
        <GlassCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="px-4 py-3 font-semibold text-muted-foreground w-12">#</th>
                  <th className="px-4 py-3 font-semibold text-muted-foreground">Task Name</th>
                  <th className="px-4 py-3 font-semibold text-muted-foreground">Status</th>
                  <th className="px-4 py-3 font-semibold text-muted-foreground">Priority</th>
                  <th className="px-4 py-3 font-semibold text-muted-foreground">Due Date</th>
                  <th className="px-4 py-3 font-semibold text-muted-foreground">Assignees</th>
                  <th className="px-4 py-3 font-semibold text-muted-foreground text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {tasks.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">No tasks found</td>
                  </tr>
                )}
                {tasks.map((task, index) => (
                  <tr key={task.id} className="hover:bg-accent/50 transition-colors">
                    <td className="px-4 py-3 text-muted-foreground">{index + 1}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium cursor-pointer hover:text-primary" onClick={() => handleEditClick(task)}>{task.name}</p>
                      {task.isDelayed && <span className="text-[10px] font-medium text-red-600 bg-red-100 px-1.5 py-0.5 rounded ml-2">Delayed</span>}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task.id, e.target.value)}
                        className="text-xs rounded border bg-background px-2 py-1"
                      >
                        <option value="todo">Started</option>
                        <option value="in_progress">Pending</option>
                        <option value="review">Ongoing</option>
                        <option value="done">Finished</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        task.priority === 'urgent' ? 'bg-red-100 text-red-700' :
                        task.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                        task.priority === 'medium' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-4 py-3">
                      {task.assignees && task.assignees.length > 0 ? (
                        <div className="flex -space-x-1">
                          {task.assignees.slice(0, 3).map((aid) => {
                            const m = members.find((mm) => mm.userId === aid);
                            const initial = m?.name?.charAt(0)?.toUpperCase() || '?';
                            return (
                              <div key={aid} className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-medium text-primary ring-2 ring-background" title={m?.name || aid}>
                                {initial}
                              </div>
                            );
                          })}
                          {task.assignees.length > 3 && (
                            <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-[10px] text-muted-foreground ring-2 ring-background">
                              +{task.assignees.length - 3}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEditClick(task)} className="h-8 px-2 text-xs">Edit</Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteTask(task.id)} className="h-8 px-2 text-xs text-destructive hover:text-destructive">Delete</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {/* Files */}
      <GlassCard className="p-6 mt-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <h2 className="text-lg font-semibold">Files</h2>
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleUploadFile}
              className="hidden"
            />
            <Button
              variant="outline"
              size="sm"
              disabled={uploadingFile}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4 mr-1" />
              {uploadingFile ? 'Uploading...' : 'Upload'}
            </Button>
          </div>
        </div>
        {files.length === 0 ? (
          <p className="text-sm text-muted-foreground">No files uploaded yet.</p>
        ) : (
          <div className="space-y-2">
            {files.map((f) => (
              <div key={f.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-3 rounded-lg border hover:bg-accent transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-lg flex-shrink-0">{getFileIcon(f.mimeType)}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{f.originalName}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(f.size)} &middot; {f.uploadedBy.name}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                  <button
                    onClick={() => handleDownloadFile(f.id)}
                    className="p-1.5 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteFile(f.id, f.originalName)}
                    className="p-1.5 rounded-md hover:bg-accent text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      {/* Project Comments */}
      <GlassCard className="p-6 mt-6">
        <div className="flex items-center gap-2 mb-4">
          <MessageCircle className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold">Comments ({projectComments.length})</h2>
        </div>
        <div className="flex gap-2 mb-4">
          <Input
            placeholder="Write a comment..."
            value={projectCommentInput}
            onChange={(e) => setProjectCommentInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAddProjectComment(); } }}
          />
          <Button onClick={handleAddProjectComment} disabled={sendingProjectComment || !projectCommentInput.trim()}>
            <Send className="h-4 w-4 mr-1" />
            {sendingProjectComment ? 'Sending...' : 'Send'}
          </Button>
        </div>
        {projectComments.length === 0 ? (
          <p className="text-sm text-muted-foreground">No comments yet.</p>
        ) : (
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {projectComments.map((c) => (
              <div key={c.id} className="p-3 rounded-lg border">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-1 gap-1">
                  <span className="text-sm font-medium">{(c as any).userName || 'Unknown'}</span>
                  <span className="text-xs text-muted-foreground">{new Date(c.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-sm text-muted-foreground">{c.content}</p>
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      <Link href="/projects" className="inline-block mt-6 text-sm text-muted-foreground hover:underline">Back to Projects</Link>
      {confirmDialog}
    </div>
  );
}
