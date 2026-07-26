/**
 * -------------------------------------------------------
 * File: history/page.tsx
 *
 * Purpose:
 * Audit log and historical activity view for the user's workspace context.
 *
 * Responsibilities:
 * - Fetch a chronological feed of actions via `activityService.list`
 * - Filter activities client-side using a text query input against entity/user metadata
 * - Assign custom semantic icons and color-coding depending on action type (create, update, delete)
 * -------------------------------------------------------
 */
'use client';

import { useState, useEffect } from 'react';
import { activityService, type ActivityItem } from '@/services/api-activity';
import { AnimatedText } from '@/components/ui/animated-text';
import { Input } from '@/components/ui/input';
import { GlassCard } from '@/components/ui/glass-card';
import { History, FileText, CheckSquare, Trash2, Plus, Pencil, Upload, Download, File, FolderOpen, Users, UserMinus, UserCog } from 'lucide-react';

const ACTION_META: Record<string, { icon: any; label: string; color: string }> = {
  created: { icon: Plus, label: 'Created', color: 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/30' },
  updated: { icon: Pencil, label: 'Updated', color: 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/30' },
  deleted: { icon: Trash2, label: 'Deleted', color: 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30' },
  uploaded: { icon: Upload, label: 'Uploaded', color: 'text-indigo-600 bg-indigo-100 dark:text-indigo-400 dark:bg-indigo-900/30' },
  downloaded: { icon: Download, label: 'Downloaded', color: 'text-cyan-600 bg-cyan-100 dark:text-cyan-400 dark:bg-cyan-900/30' },
  'member added': { icon: Users, label: 'Member Added', color: 'text-emerald-600 bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-900/30' },
  'member removed': { icon: UserMinus, label: 'Member Removed', color: 'text-rose-600 bg-rose-100 dark:text-rose-400 dark:bg-rose-900/30' },
  'role updated': { icon: UserCog, label: 'Role Updated', color: 'text-amber-600 bg-amber-100 dark:text-amber-400 dark:bg-amber-900/30' },
};

export default function HistoryPage() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const res = await activityService.list({ limit: 100 });
      if (res.success) {
        setActivities(res.data);
      }
    } catch {
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  const filtered = filter
    ? activities.filter((a) =>
        a.entityName.toLowerCase().includes(filter.toLowerCase()) ||
        a.user.name.toLowerCase().includes(filter.toLowerCase()) ||
        a.action.toLowerCase().includes(filter.toLowerCase()) ||
        a.entityType.toLowerCase().includes(filter.toLowerCase())
      )
    : activities;

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <AnimatedText text="Activity History" as="h1" className="text-3xl font-bold tracking-tight" />
      </div>

      <div className="mb-6">
        <Input
          placeholder="Search history by name, action, or person..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="max-w-md"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 rounded-xl skeleton" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <History className="h-12 w-12 mb-4 opacity-30" />
          <p className="text-lg font-medium">{activities.length === 0 ? 'No activity yet' : 'No matching entries'}</p>
          <p className="text-sm">Actions on projects and tasks will appear here.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((a) => {
            const meta = ACTION_META[a.action] || ACTION_META.updated;
            const Icon = meta.icon;
            const TypeIcon = a.entityType === 'project' ? FileText : a.entityType === 'task' ? CheckSquare : a.entityType.includes('workspace') ? FolderOpen : File;
            return (
              <GlassCard key={a.id} className="p-4">
                <div className="flex items-center gap-4">
                  <div className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${meta.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">
                      <span className="font-medium">{a.user.name}</span>
                      {' '}{a.action}{' '}
                      <span className="font-medium">{a.entityType}</span>
                      {' '}<span className="font-semibold">{a.entityName}</span>
                    </p>
                    {a.details && (
                      <p className="text-xs text-muted-foreground mt-0.5">{a.details}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full">
                      <TypeIcon className="h-3 w-3" />
                      {a.entityType}
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(a.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
