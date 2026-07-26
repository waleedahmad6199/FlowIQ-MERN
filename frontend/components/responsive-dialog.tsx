/**
 * -------------------------------------------------------
 * File: responsive-dialog.tsx
 *
 * Purpose:
 * Hybrid UI component that adjusts styling depending on the screen size (mobile vs desktop).
 *
 * Responsibilities:
 * - Render a standard Dialog on Desktop and a Bottom-Drawer on Mobile
 * - Enforce consistent structural layout across both implementations
 * -------------------------------------------------------
 */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface ResponsiveDialogProps {
  title?: string;
  description?: string;
}

export function ResponsiveDialog({ title = 'Confirm Action', description = '' }: ResponsiveDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-4">
      {/* Desktop */}
      <div className="hidden lg:flex gap-2 items-start">
        <Button variant="outline" onClick={() => setOpen(true)}>Confirm Action</Button>
        <Link href="#" className="text-sm text-primary hover:underline">{title}</Link>
      </div>

      {/* Mobile */}
      <Button onClick={() => setOpen(true)}>{title}</Button>

      {open && (
        <>
          <div className="fixed inset-0 z-[100] bg-black/60" onClick={() => setOpen(false)} />
          <div className="fixed bottom-0 left-0 right-0 top-auto sm:top-auto sm:left-auto sm:right-auto sm:w-full sm:max-w-md sm:bg-background sm:border-t md:bottom-auto md:left-auto md:right-auto md:w-full rounded-t-xl md:rounded-xl shadow-lg animate-in slide-in-from-bottom duration-300">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="text-base font-semibold">{title}</h3>
              <button onClick={() => setOpen(false)}><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path fill="currentColor" d="M4.5 1h7a.5.5 0 0 1 .5.5v9a.5.5 0 0 1-.5.5H4.5A.5.5 0 0 1 4 10.5V1.5A.5.5 0 0 1 4.5 1z"/></svg></button>
            </div>

            {description && <p className="px-4 pb-3 text-sm text-muted-foreground">{description}</p>}

            <div className="flex gap-2 p-4 border-t justify-end">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Link href="#" className="flex-1"><Button>Confirm</Button></Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default ResponsiveDialog;
