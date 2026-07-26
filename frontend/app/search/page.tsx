'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiClient } from '@/axios';
import { AnimatedText } from '@/components/ui/animated-text';
import { Input } from '@/components/ui/input';
import { GlassCard } from '@/components/ui/glass-card';
import { Search, FolderKanban, CheckSquare, ArrowRight } from 'lucide-react';

interface ProjectResult {
  id: string;
  name: string;
  description: string;
  workspaceId: string | null;
  createdAt: string;
}

interface TaskResult {
  id: string;
  name: string;
  status: string;
  projectId: string | null;
  projectName: string;
}

interface SearchResults {
  projects: ProjectResult[];
  tasks: TaskResult[];
}

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResults>({ projects: [], tasks: [] });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!initialQuery.trim()) return;
    setLoading(true);
    apiClient.get<{ success: boolean; data: SearchResults }>('/search', { params: { q: initialQuery } })
      .then((res) => {
        if (res.success && res.data) {
          setResults(res.data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [initialQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const total = results.projects.length + results.tasks.length;

  return (
    <div>
      <div className="mb-6">
        <AnimatedText text="Search" as="h1" className="text-3xl font-bold tracking-tight mb-4" />
        <form onSubmit={handleSubmit} className="relative max-w-xl">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects and tasks..."
            className="pl-9"
            autoFocus
          />
        </form>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-16 rounded-xl skeleton" />)}
        </div>
      ) : initialQuery ? (
        <div className="space-y-6">
          <p className="text-sm text-muted-foreground">
            {total} result{total !== 1 ? 's' : ''} for &ldquo;{initialQuery}&rdquo;
          </p>

          {results.projects.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <FolderKanban className="h-4 w-4" /> Projects ({results.projects.length})
              </h2>
              <div className="space-y-2">
                {results.projects.map((p) => (
                  <Link key={p.id} href={`/projects/${p.id}`}>
                    <GlassCard tilt className="p-4 hover:bg-accent/50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{p.name}</p>
                          {p.description && <p className="text-sm text-muted-foreground truncate">{p.description}</p>}
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
                      </div>
                    </GlassCard>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {results.tasks.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <CheckSquare className="h-4 w-4" /> Tasks ({results.tasks.length})
              </h2>
              <div className="space-y-2">
                {results.tasks.map((t) => (
                  <Link key={t.id} href={t.projectId ? `/projects/${t.projectId}` : '#'}>
                    <GlassCard tilt className="p-4 hover:bg-accent/50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{t.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {t.projectName && <span>Project: {t.projectName}</span>}
                            {t.projectName && t.status && <span> &middot; </span>}
                            {t.status && <span className="capitalize">{t.status.replace('_', ' ')}</span>}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
                      </div>
                    </GlassCard>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {total === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Search className="h-12 w-12 mb-4 opacity-30" />
              <p className="text-lg font-medium">No results found</p>
              <p className="text-sm">Try a different search term.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <Search className="h-12 w-12 mb-4 opacity-30" />
          <p className="text-lg font-medium">Search projects and tasks</p>
          <p className="text-sm">Type a query above to get started.</p>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-6 text-center text-muted-foreground">Loading...</div>}>
      <SearchContent />
    </Suspense>
  );
}
