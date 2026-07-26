/**
 * -------------------------------------------------------
 * File: context-menu.tsx
 *
 * Purpose:
 * Provides an inline popup menu for secondary actions triggered by user interaction.
 *
 * Responsibilities:
 * - Manage the open/close state of the dropdown payload
 * - Render an overlay backdrop to catch outside clicks for closing
 * - Expose ContextMenuItem building block for consistent option layouts
 * -------------------------------------------------------
 */
'use client';

import * as React from 'react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { MoreVertical, Copy, Edit, Trash2, Share2 } from 'lucide-react';

interface ContextMenuProps {
  children: React.ReactNode;
  trigger?: React.ReactElement;
}

export function ContextMenu({ children, trigger }: ContextMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-block">
      {trigger ? React.cloneElement(trigger as any, { onContextMenu: (e: React.MouseEvent) => { e.preventDefault(); setOpen(true); }}) : (
        <button onClick={() => setOpen(!open)}>{children}</button>
      )}

      {open && (
        <>
          <div className="fixed inset-0 z-[99]" onClick={() => setOpen(false)} />
          <div className={`absolute right-0 top-full mt-1 min-w-[160px] rounded-md border bg-popover text-popover-foreground shadow-lg z-[100] animate-in fade-in zoom-in-95`}>
            {children}
          </div>
        </>
      )}
    </div>
  );
}

export function ContextMenuContent({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative z-[100]">
      {children}
    </div>
  );
}

export const ContextMenuItem = ({ icon: Icon, label, onClick }: { icon?: React.ComponentType<{ size: number }>; label: string; onClick: () => void }) => (
  <button className="w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-accent rounded-sm" onClick={onClick}>
    {Icon && <Icon size={14} />}
    {label}
  </button>
);

export default ContextMenu;
