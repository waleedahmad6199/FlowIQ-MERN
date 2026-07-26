/**
 * -------------------------------------------------------
 * File: infinite-scroll.tsx
 *
 * Purpose:
 * Headless utility component to trigger data fetching when scrolled into view.
 *
 * Responsibilities:
 * - Render an invisible div and observe its intersection with the viewport
 * - Trigger `onLoadMore` callback efficiently using `IntersectionObserver`
 * - Render fallback skeleton loaders while `isLoading` is true
 * -------------------------------------------------------
 */
import { useEffect, useRef } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

interface InfiniteScrollProps {
  onLoadMore?: () => void;
  isLoading?: boolean;
  hasMore?: boolean;
}

export function InfiniteScroll({ onLoadMore, isLoading = false, hasMore = true }: InfiniteScrollProps) {
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    if (!hasMore || !onLoadMore) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasMore) {
          onLoadMore();
        }
      },
      { threshold: 0.1 },
    );

    const target = document.querySelector('[data-infinite-scroll]');
    observer.observe(target as Element);

    return () => observer.disconnect();
  }, [onLoadMore, hasMore]);

  if (!hasMore) return null;

  return (
    <>
      <div data-infinite-scroll className="h-20" />
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 rounded-md" />
          ))}
        </div>
      )}
    </>
  );
}

export default InfiniteScroll;
