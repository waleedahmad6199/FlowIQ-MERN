/**
 * -------------------------------------------------------
 * File: loading-page.tsx
 *
 * Purpose:
 * Contextual skeleton loading screen used during route transitions or data fetching.
 *
 * Responsibilities:
 * - Accept a layout type prop (`page`, `card`, `list`) to mimic the final UI layout structure
 * - Render animated Skeleton blocks to prevent layout shift
 * -------------------------------------------------------
 */
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';

interface LoadingPageProps {
  type?: 'page' | 'card' | 'list';
}

export function LoadingPage({ type = 'page' }: LoadingPageProps) {
  switch (type) {
    case 'card':
      return (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <div className="p-4 space-y-3">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-[80%]" />
              </div>
            </Card>
          ))}
        </div>
      );

    case 'list':
      return (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4 p-4 rounded-md border">
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-[60%]" />
                <Skeleton className="h-3 w-[40%]" />
              </div>
            </div>
          ))}
        </div>
      );

    case 'page':
    default:
      return (
        <div className="space-y-6">
          <Skeleton className="h-10 w-64" />
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <div className="p-4 space-y-3">
                <Skeleton className="h-5 w-[200px]" />
                <div className="grid grid-cols-4 gap-4">
                  {Array.from({ length: 4 }, (_, j) => (
                    <div key={j} className="space-y-2">
                      <Skeleton className="h-6 w-full rounded-md" />
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      );
  }
}

export default LoadingPage;
