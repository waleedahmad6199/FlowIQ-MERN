/**
 * -------------------------------------------------------
 * File: AppLayout.tsx
 *
 * Purpose:
 * Primary wrapper component defining the main application shell structure.
 *
 * Responsibilities:
 * - Intelligently hide app scaffolding (sidebar/header) on auth/landing pages
 * - Inject global contextual providers (NotificationProvider)
 * - Render responsive layouts embedding `Sidebar`, `Header`, and Mobile overlays
 * -------------------------------------------------------
 */
'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { NotificationProvider } from '@/providers/NotificationProvider';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useUIStore } from '@/store/ui-store';
import { useAuthStore } from '@/store/auth-store';
import { authService } from '@/services/api-auth';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/register') || pathname.startsWith('/forgot-password');
  const isLandingPage = pathname === '/';

  if (isAuthPage || isLandingPage) {
    return <main>{children}</main>;
  }

  return (
    <NotificationProvider>
      <div className="flex min-h-screen">
        {/* Sidebar - hidden on mobile until toggled */}
        <Sidebar collapsed={false} />

        {/* Main content area */}
        <div className="flex flex-1 flex-col overflow-hidden lg:pl-[17rem] transition-all duration-300">
          <Header />
          <main className="flex-1 overflow-auto px-4 lg:px-8 pb-8 pt-4">{children}</main>
        </div>
      </div>

      {/* Mobile menu overlay with navigation */}
      <MobileMenuOverlay />
    </NotificationProvider>
  );
}

function MobileMenuOverlay() {
  const router = useRouter();
  const isMobileMenuOpen = useUIStore((s) => s.isMobileMenuOpen);
  const setMobileMenuOpen = useUIStore((s) => s.setMobileMenuOpen);
  const logout = useAuthStore((s) => s.logout);

  return (
    <>
      <div className={`fixed inset-0 z-50 transition-all duration-300 ${isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        {/* Backdrop */}
        {isMobileMenuOpen && <div className="absolute inset-0 bg-black/60" onClick={() => setMobileMenuOpen(false)} />}

        {/* Menu panel */}
        <aside className={`relative h-full w-80 overflow-y-auto p-4 lg:hidden ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 glass-panel-heavy`}>
          <div className="flex items-center justify-between mb-6">
            <span className="text-xl font-bold text-primary">FlowIQ</span>
            <button onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-md hover:bg-muted">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path fill="currentColor" d="M1.5 1h13a.5.5 0 0 1 0 1H1.5A.5.5 0 0 1 1 1v1a.5.5 0 0 1 .5.5V4a.5.5 0 0 1-1 0V2a.5.5 0 0 1 .5-.5zM0 7h16a.5.5 0 0 1 0 1H0a.5.5 0 0 1 0-1zm0 4h16a.5.5 0 0 1 0 1H0a.5.5 0 0 1 0-1z"/></svg>
            </button>
          </div>

          <nav className="space-y-1">
            <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className="block rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground">Dashboard</Link>
            <Link href="/workspaces" onClick={() => setMobileMenuOpen(false)} className="block rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground">Workspaces</Link>
            <Link href="/projects" onClick={() => setMobileMenuOpen(false)} className="block rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground">Projects</Link>
            <Link href="/history" onClick={() => setMobileMenuOpen(false)} className="block rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground">History</Link>
            <Link href="/blocked" onClick={() => setMobileMenuOpen(false)} className="block rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground">Blocked</Link>
          </nav>

          {/* User section */}
          <div className="mt-auto border-t pt-4 space-y-1">
            <Link href="/settings" onClick={() => setMobileMenuOpen(false)} className="block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground">Settings</Link>
            <button onClick={() => { logout(); authService.logout().catch(() => {}); router.replace('/login'); }} className="w-full flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground">
              Logout
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}
