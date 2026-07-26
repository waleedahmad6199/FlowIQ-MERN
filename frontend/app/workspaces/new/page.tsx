'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { workspaceService } from '@/services/api-workspaces';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default function CreateWorkspacePage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setError('');

    try {
      const response = await workspaceService.create(name.trim(), description);
      if (response.success) {
        router.push('/workspaces');
      } else {
        setError(response.error || 'Failed to create workspace');
      }
    } catch (err: any) {
      setError(err?.response?.data?.error || err?.message || 'Failed to create workspace. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)] items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create Workspace</CardTitle>
          <CardDescription>Set up a new workspace for your team</CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 p-3 rounded-md bg-destructive/10 text-destructive text-sm border border-destructive">{error}</div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label htmlFor="workspace-name" className="block text-sm font-medium mb-1">Workspace Name</label>
                <Input id="workspace-name" type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="My Team" />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium mb-1">Description (optional)</label>
                <Input id="description" type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What this workspace is for..." />
              </div>

              <Button type="submit" disabled={loading || !name.trim()}>
                {loading ? 'Creating...' : 'Create Workspace'}
              </Button>
            </div>
          </form>

          <Link href="/dashboard" className="block mt-4 text-center text-sm text-muted-foreground hover:underline">
            Back to Dashboard
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
