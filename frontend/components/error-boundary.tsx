/**
 * -------------------------------------------------------
 * File: error-boundary.tsx
 *
 * Purpose:
 * Fallback UI element rendered when a child component crashes during render.
 *
 * Responsibilities:
 * - Display a generic but friendly error message instead of crashing the full page
 * - Provide immediate recovery action paths like Dashboard navigation or reload
 * -------------------------------------------------------
 */
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface ErrorBoundaryProps {
  error: Error | null;
}

export function ErrorBoundary({ error }: ErrorBoundaryProps) {
  if (!error) return null;

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-8rem)] p-6">
      <div className="text-center max-w-md">
        <h2 className="text-2xl font-bold mb-4 text-destructive">Something went wrong</h2>
        <p className="text-muted-foreground mb-6">{error.message}</p>
        <div className="flex gap-3 justify-center">
          <Link href="/dashboard" className="rounded-md bg-primary px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors">Go to Dashboard</Link>
          <Button variant="outline" onClick={() => window.location.reload()}><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path fill="currentColor" d="M5.87 8h4.26L9.17 6.07l-.5.5-1.31-1.32v4.64H5.87V8zm1.31 0h1.95V4.9l1.31 1.32L9.43 8H7.18z"/></svg> Reload</Button>
        </div>
      </div>
    </div>
  );
}

export default ErrorBoundary;
