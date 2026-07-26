import * as React from 'react';
import { cn } from '@/lib/utils';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  tilt?: boolean;   // kept for API compatibility — visual tilt is a progressive enhancement
}

/**
 * GlassCard — frosted-glass style card container.
 */
export function GlassCard({ className, tilt: _tilt, ...props }: GlassCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border/60 bg-background/80 shadow-sm backdrop-blur-sm transition-shadow hover:shadow-md',
        className,
      )}
      {...props}
    />
  );
}
