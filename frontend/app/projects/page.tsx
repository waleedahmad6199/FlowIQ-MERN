/**
 * -------------------------------------------------------
 * File: frontend/app/projects/page.tsx
 *
 * Purpose:
 * Renders the main projects listing page for the user.
 *
 * Responsibilities:
 * - Fetch and display all projects accessible to the current user
 * - Provide links to create new projects or view project details
 * - Render loading skeletons and empty states
 * -------------------------------------------------------
 */
'use client';

import { useEffect, useState } from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { AnimatedText } from '@/components/ui/animated-text';
import { projectService } from '@/services/api-projects';
import type { Project } from '@/types';
import Link from 'next/link';

/**
 * ProjectsPage Component
 * 
 * Main entry point for the /projects route.
 * Handles fetching the project list on mount and rendering the grid of Project cards.
 */
export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    projectService.list()
      .then((res) => {
        if (res.success && res.data) {
          setProjects(res.data.data);
        } else {
          setError(res.error || 'Failed to load projects');
        }
      })
      .catch((err) => setError(err?.message || 'Failed to load projects'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <AnimatedText text="Projects" as="h1" className="text-3xl font-bold tracking-tight" />
        <Link href="/projects/new" className="rounded-md bg-primary text-primary-foreground shadow hover:bg-primary/90 hover:shadow-lg hover:-translate-y-0.5 px-4 py-2 text-sm font-medium transition-all flex items-center gap-2">
          + New Project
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
      ) : projects.length === 0 ? (
        <GlassCard className="p-8 mt-12 max-w-2xl mx-auto border-dashed border-2 border-white/20 bg-white/5">
          <div className="text-center py-12">
            <h3 className="text-lg font-medium mb-2">No projects yet</h3>
            <p className="text-muted-foreground mb-4">Create your first project to get started with task management.</p>
            <Link href="/projects/new" className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground shadow hover:bg-primary/90 hover:shadow-lg hover:-translate-y-0.5 px-6 py-2 text-sm font-medium transition-all">
              Create Project
            </Link>
          </div>
        </GlassCard>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <Link key={p.id} href={`/projects/${p.id}`} className="block">
              <GlassCard className="p-6">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-semibold mb-1">{p.name}</h3>
                  {p.workspaceName && (
                    <span className="text-[11px] text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-full shrink-0 mt-0.5">{p.workspaceName}</span>
                  )}
                </div>
                {p.description && <p className="text-sm text-muted-foreground">{p.description}</p>}
                <p className="text-xs text-muted-foreground mt-3">Created {new Date(p.createdAt).toLocaleDateString()}</p>
              </GlassCard>
            </Link>
          ))}
        </div>
      )}

      {error && <p className="text-destructive text-sm mt-4 text-center">{error}</p>}

      <Link href="/dashboard" className="inline-block mt-6 text-sm text-muted-foreground hover:underline">Back to Dashboard</Link>
    </div>
  );
}
