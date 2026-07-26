'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { projectService } from '@/services/api-projects';
import { workspaceService } from '@/services/api-workspaces';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import type { Workspace } from '@/types';
import { Sparkles, Loader2 } from 'lucide-react';

export default function NewProjectPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [workspaceId, setWorkspaceId] = useState('');
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [aiAssist, setAiAssist] = useState(false);

  useEffect(() => {
    workspaceService.list().then((res) => {
      if (res.success && res.data) setWorkspaces(res.data);
    }).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (aiAssist && !description.trim()) return;

    setLoading(true);
    setError('');

    try {
      const response = await projectService.create(workspaceId || undefined, {
        name: name.trim(),
        description: description || undefined,
        aiAssist,
      });
      if (response.success) {
        router.push('/projects');
      } else {
        setError(response.error || 'Failed to create project');
      }
    } catch (err: any) {
      setError(err?.response?.data?.error || err?.message || 'Failed to create project. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)] items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create New Project</CardTitle>
          <CardDescription>Set up a new project with its own tasks and boards</CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 p-3 rounded-md bg-destructive/10 text-destructive text-sm border border-destructive">{error}</div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label htmlFor="project-name" className="block text-sm font-medium mb-1">Project Name</label>
                <Input id="project-name" type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="My Project" />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium mb-1">
                  Description {aiAssist ? <span className="text-destructive">*</span> : '(optional)'}
                </label>
                <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What is this project about?" />
                {aiAssist && !description.trim() && (
                  <p className="text-xs text-destructive mt-1">Description is required when AI-assisted task generation is enabled.</p>
                )}
              </div>

              <div className="flex items-center justify-between rounded-md border p-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Generate AI-assisted tasks</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={aiAssist}
                  onClick={() => setAiAssist(!aiAssist)}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${aiAssist ? 'bg-primary' : 'bg-input'}`}
                >
                  <span className={`pointer-events-none block h-4 w-4 rounded-full bg-background shadow-lg ring-0 transition-transform ${aiAssist ? 'translate-x-4' : 'translate-x-0'}`} />
                </button>
              </div>
              {aiAssist && (
                <p className="text-xs text-muted-foreground -mt-2">Tasks will be generated based on the project description. You can edit them later.</p>
              )}

              <div>
                <label htmlFor="workspace" className="block text-sm font-medium mb-1">Workspace</label>
                <select
                  id="workspace"
                  value={workspaceId}
                  onChange={(e) => setWorkspaceId(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">Personal (no workspace)</option>
                  {workspaces.map((ws) => (
                    <option key={ws.id} value={ws.id}>{ws.name}</option>
                  ))}
                </select>
              </div>

              <Button type="submit" disabled={loading || !name.trim() || (aiAssist && !description.trim())}>
                {loading ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Creating...</>
                ) : (
                  aiAssist ? 'Create with AI Tasks' : 'Create Project'
                )}
              </Button>
            </div>
          </form>

          <Link href="/projects" className="block mt-4 text-center text-sm text-muted-foreground hover:underline">
            Back to Projects
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
