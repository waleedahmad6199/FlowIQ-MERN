/**
 * -------------------------------------------------------
 * File: responsive-nav.tsx
 *
 * Purpose:
 * Sub-navigation menu layout optimized for both desktop and mobile contexts.
 *
 * Responsibilities:
 * - Present horizontal, inline link groups when space permits
 * - Collapse into a vertical slide-out drawer on narrow viewports
 * - Integrate cleanly with global application store (`useUIStore`) for drawer toggles
 * -------------------------------------------------------
 */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Menu, X, LayoutDashboard, FolderKanban, KanbanSquare } from 'lucide-react';
import { useUIStore } from '@/store/ui-store';

interface ResponsiveNavProps {
  links: Array<{ href: string; label: string; icon: React.ComponentType<{ size: number }> }>;
}

export function ResponsiveNav({ links }: ResponsiveNavProps) {
  const isMobileMenuOpen = useUIStore((s) => s.isMobileMenuOpen);
  const setMobileMenuOpen = useUIStore((s) => s.setMobileMenuOpen);

  return (
    <nav className="w-full">
      {/* Desktop nav */}
      <div className="hidden lg:flex items-center gap-1 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 py-3">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium hover:bg-accent transition-colors">
            <link.icon size={16} />
            {link.label}
          </Link>
        ))}
      </div>

      {/* Mobile nav */}
      <div className="lg:hidden border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 py-2">
        <button onClick={() => setMobileMenuOpen(true)} className="flex items-center gap-2 p-2 rounded-md hover:bg-muted w-full">
          <Menu size={18} />
          Menu
        </button>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="py-3 space-y-1 animate-in slide-in-from-top-4">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-accent transition-colors">
                <link.icon size={18} />
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}

export default ResponsiveNav;
