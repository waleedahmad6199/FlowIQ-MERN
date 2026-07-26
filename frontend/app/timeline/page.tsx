'use client';

import { useState, useEffect } from 'react';
import { activityService, type ActivityItem } from '@/services/api-activity';
import { AnimatedText } from '@/components/ui/animated-text';
import { Input } from '@/components/ui/input';
import { GlassCard } from '@/components/ui/glass-card';
import { History, FileText, CheckSquare, Trash2, Plus, Pencil, Upload, Download, File, FolderOpen, Users, UserMinus, UserCog } from 'lucide-react';

const ACTION_META: Record<string, { icon: any; label: string; color: string; bgColor: string }> = {
  created: { icon: Plus, label: 'Created', color: 'text-green-600 dark:text-green-400', bgColor: 'bg-green-100 dark:bg-green-900/30' },
  updated: { icon: Pencil, label: 'Updated', color: 'text-blue-600 dark:text-blue-400', bgColor: 'bg-blue-100 dark:bg-blue-900/30' },
  deleted: { icon: Trash2, label: 'Deleted', color: 'text-red-600 dark:text-red-400', bgColor: 'bg-red-100 dark:bg-red-900/30' },
  uploaded: { icon: Upload, label: 'Uploaded', color: 'text-indigo-600 dark:text-indigo-400', bgColor: 'bg-indigo-100 dark:bg-indigo-900/30' },
  downloaded: { icon: Download, label: 'Downloaded', color: 'text-cyan-600 dark:text-cyan-400', bgColor: 'bg-cyan-100 dark:bg-cyan-900/30' },
  'member added': { icon: Users, label: 'Member Added', color: 'text-emerald-600 dark:text-emerald-400', bgColor: 'bg-emerald-100 dark:bg-emerald-900/30' },
  'member removed': { icon: UserMinus, label: 'Member Removed', color: 'text-rose-600 dark:text-rose-400', bgColor: 'bg-rose-100 dark:bg-rose-900/30' },
  'role updated': { icon: UserCog, label: 'Role Updated', color: 'text-amber-600 dark:text-amber-400', bgColor: 'bg-amber-100 dark:bg-amber-900/30' },
};

export default function TimelinePage() {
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
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <AnimatedText text="Activity Timeline" as="h1" className="text-3xl font-bold tracking-tight" />
      </div>

      <div className="mb-8">
        <Input
          placeholder="Filter timeline by name, action, or person..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="max-w-md"
        />
      </div>

      {loading ? (
        <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
          {[1, 2, 3].map((i) => (
            <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-slate-300 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2" />
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] h-24 rounded-xl skeleton" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <History className="h-12 w-12 mb-4 opacity-30" />
          <p className="text-lg font-medium">{activities.length === 0 ? 'No activity yet' : 'No matching entries'}</p>
        </div>
      ) : (
        <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent pb-10">
          {filtered.map((a, index) => {
            const meta = ACTION_META[a.action] || ACTION_META.updated;
            const Icon = meta.icon;
            const TypeIcon = a.entityType === 'project' ? FileText : a.entityType === 'task' ? CheckSquare : a.entityType.includes('workspace') ? FolderOpen : File;
            const isLeft = index % 2 === 0;

            return (
              <div key={a.id} className={`relative flex items-center justify-between md:justify-normal ${isLeft ? 'md:flex-row-reverse' : ''} group`}>
                
                {/* Timeline Icon Marker */}
                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-background shrink-0 md:order-1 ${isLeft ? 'md:translate-x-1/2' : 'md:-translate-x-1/2'} ${meta.bgColor} ${meta.color} shadow-sm z-10`}>
                  <Icon className="h-4 w-4" />
                </div>
                
                {/* Timeline Content */}
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)]">
                  <GlassCard className="p-4 relative">
                    {/* Arrow Pointer */}
                    <div className={`absolute top-4 w-3 h-3 bg-card border-t border-l ${isLeft ? 'right-[-7px] rotate-[135deg] border-b-0 border-r-0' : 'left-[-7px] -rotate-45'} border-border hidden md:block z-0`} />

                    <div className="flex flex-col gap-2 relative z-10">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-muted-foreground">
                                {new Date(a.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} at {new Date(a.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <div className="flex items-center gap-1 text-[10px] text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold">
                                <TypeIcon className="h-3 w-3" />
                                {a.entityType}
                            </div>
                        </div>

                        <p className="text-sm">
                            <span className="font-semibold text-primary">{a.user.name}</span>
                            {' '} <span className="text-muted-foreground">{a.action}</span> {' '}
                            <span className="font-semibold">{a.entityName}</span>
                        </p>
                        
                        {a.details && (
                            <div className="mt-2 text-xs text-muted-foreground bg-accent/30 p-2 rounded-md border border-border/50">
                                {a.details}
                            </div>
                        )}
                    </div>
                  </GlassCard>
                </div>
                
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
