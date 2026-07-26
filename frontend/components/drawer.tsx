/**
 * -------------------------------------------------------
 * File: drawer.tsx
 *
 * Purpose:
 * Off-canvas slide-out panel used for presenting detailed content on mobile or desktop.
 *
 * Responsibilities:
 * - Handle enter/exit sliding animations smoothly
 * - Catch outside clicks using an event listener mapped to a backdrop
 * - Encapsulate header and dismissable state functionality natively
 * -------------------------------------------------------
 */
'use client';

import { cn } from '@/lib/utils';
import { X, ChevronRight } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export function Drawer({ open, onClose, children }: DrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (drawerRef.current && !drawerRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open, onClose]);

  return (
    <div className="fixed inset-0 z-[100]">
      {/* Backdrop */}
      {open && (
        <div className="absolute inset-0 bg-black/60 animate-in fade-in duration-200" onClick={onClose} />
      )}

      {/* Drawer panel */}
      <div ref={drawerRef} className={`fixed top-0 bottom-0 right-0 z-[100] w-full sm:w-[400px] bg-background shadow-xl transition-transform duration-300 ${open ? 'translate-x-0' : 'translate-x-full'}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Drawer Content</h2>
          <button onClick={onClose} className="p-2 rounded-md hover:bg-muted"><X className="h-4 w-4" /></button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export default Drawer;
