/**
 * -------------------------------------------------------
 * File: empty-state.tsx
 *
 * Purpose:
 * Presentational component displayed when lists or sections lack content.
 *
 * Responsibilities:
 * - Show a placeholder icon, title, and descriptive text
 * - Optionally display a call-to-action button linking the user to creation flows
 * -------------------------------------------------------
 */
import Link from 'next/link';

interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
}

export function EmptyState({ title, description = '', actionLabel, actionHref }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><path fill="#E5E7EB" d="M24 6c-3.9 0-7 3.1-7 7v2H15v2h2v13c0 3.9 3.1 7 7 7s7-3.1 7-7V27h2v-2H34V13c0-3.9-3.1-7-7-7z"/></svg>
      <h3 className="text-lg font-medium mt-4 mb-2">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground max-w-md mb-6">{description}</p>
      )}
      {actionLabel && actionHref && (
        <Link href={actionHref} className="rounded-md bg-primary px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export default EmptyState;
