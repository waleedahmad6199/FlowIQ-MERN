/**
 * -------------------------------------------------------
 * File: frontend/app/workspaces/page.tsx
 *
 * Purpose:
 * Renders the main workspaces listing page.
 *
 * Responsibilities:
 * - Fetch and display all workspaces the user is a member of
 * - Provide a dialog to edit workspace details (name, description)
 * - Provide functionality to delete a workspace with confirmation
 * - Route users to create a new workspace or view a specific one
 * -------------------------------------------------------
 */
'use client';

import { useEffect, useState } from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { AnimatedText } from '@/components/ui/animated-text';
import { workspaceService } from '@/services/api-workspaces';
import type { Workspace } from '@/types';
import Link from 'next/link';
import { Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useConfirm } from '@/hooks/use-confirm';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

/**
 * WorkspacesPage Component
 * 
 * Main entry point for the /workspaces route.
 * Handles loading, editing, and deleting workspaces.
 */
export default function WorkspacesPage() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { confirm, dialog: confirmDialog } = useConfirm();

  const [editingWs, setEditingWs] = useState<Workspace | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadWorkspaces();
  }, []);

  /**
   * Fetches the list of workspaces from the API and updates state.
   */
  const loadWorkspaces = () => {
    setLoading(true);
    workspaceService.list()
      .then((res) => {
        if (res.success && res.data) {
          setWorkspaces(res.data);
        } else {
          setError(res.error || 'Failed to load workspaces');
        }
      })
      .catch((err) => setError(err?.message || 'Failed to load workspaces'))
      .finally(() => setLoading(false));
  };

  /**
   * Prompts the user for confirmation and deletes the specified workspace.
   * @param ws - The workspace object to delete
   */
  const handleDelete = async (ws: Workspace) => {
    const ok = await confirm({
      title: 'Delete Workspace',
      message: `Are you sure you want to delete "${ws.name}"? This action cannot be undone.`,
      confirmLabel: 'Delete Workspace',
      variant: 'destructive',
    });
    if (!ok) return;

    try {
      await workspaceService.delete(ws.id);
      setWorkspaces((prev) => prev.filter((w) => w.id !== ws.id));
    } catch (err: any) {
      setError(err?.message || 'Failed to delete workspace');
    }
  };

  /**
   * Opens the edit dialog and populates the form fields with the workspace's current data.
   * @param ws - The workspace object to edit
   */
  const openEdit = (ws: Workspace) => {
    setEditingWs(ws);
    setEditName(ws.name);
    setEditDescription(ws.description || '');
  };

  /**
   * Submits the updated workspace data to the API and updates local state.
   */
  const handleEditSave = async () => {
    if (!editingWs || !editName.trim()) return;
    setSaving(true);
    try {
      const res = await workspaceService.update({
        id: editingWs.id,
        name: editName.trim(),
        description: editDescription.trim(),
      });
      if (res.success && res.data) {
        setWorkspaces((prev) => prev.map((w) => w.id === editingWs.id ? res.data! : w));
        setEditingWs(null);
      } else {
        setError(res.error || 'Failed to update workspace');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to update workspace');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {confirmDialog}
      <Dialog open={!!editingWs} onOpenChange={(open) => !open && setEditingWs(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Workspace</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <label className="text-sm font-medium mb-1 block">Workspace Name</label>
              <Input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Workspace Name" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Description</label>
              <Textarea value={editDescription} onChange={(e) => setEditDescription(e.target.value)} placeholder="Workspace Description" rows={3} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setEditingWs(null)} disabled={saving}>Cancel</Button>
              <Button onClick={handleEditSave} disabled={saving || !editName.trim()}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <AnimatedText text="Workspaces" as="h1" className="text-3xl font-bold tracking-tight" />
        <Link href="/workspaces/new" className="rounded-md bg-primary text-primary-foreground shadow hover:bg-primary/90 hover:shadow-lg hover:-translate-y-0.5 px-4 py-2 text-sm font-medium transition-all flex items-center gap-2">
          + Create Workspace
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="rounded-xl border bg-card p-6 animate-pulse">
              <div className="h-5 bg-muted rounded w-3/4 mb-2" />
              <div className="h-4 bg-muted rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : workspaces.length === 0 ? (
        <GlassCard className="mt-12 max-w-2xl mx-auto border-dashed border-2 border-white/20 bg-white/5">
          <div className="p-8">
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No workspaces yet. Create your first one.</p>
              <Link href="/workspaces/new" className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground shadow hover:bg-primary/90 hover:shadow-lg hover:-translate-y-0.5 px-6 py-2 text-sm font-medium transition-all">
                Create a Workspace
              </Link>
            </div>
          </div>
        </GlassCard>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workspaces.map((ws) => (
            <div key={ws.id} className="relative group">
              <Link href={`/workspaces/${ws.id}`} className="block h-full">
                <GlassCard className="p-6 h-full transition-all hover:ring-1 hover:ring-primary/50">
                  <h3 className="text-lg font-semibold mb-1 pr-16">{ws.name}</h3>
                  {ws.description && <p className="text-sm text-muted-foreground">{ws.description}</p>}
                  <p className="text-xs text-muted-foreground mt-3">Created {new Date(ws.createdAt).toLocaleDateString()}</p>
                </GlassCard>
              </Link>
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 z-10">
                <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/20 hover:text-primary" onClick={(e) => { e.preventDefault(); e.stopPropagation(); openEdit(ws); }}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-destructive/20 text-destructive hover:text-destructive" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDelete(ws); }}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {error && <p className="text-destructive text-sm mt-4 text-center">{error}</p>}

      <Link href="/dashboard" className="inline-block mt-6 text-sm text-muted-foreground hover:underline">Back to Dashboard</Link>
    </div>
  );
}
