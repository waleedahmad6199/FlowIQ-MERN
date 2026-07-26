/**
 * -------------------------------------------------------
 * File: Sidebar.tsx
 *
 * Purpose:
 * Primary left-hand navigation menu for the application.
 *
 * Responsibilities:
 * - Render navigation links based on user routing
 * - Highlight the currently active route path
 * - Support responsive collapse/expand behavior for smaller screens
 * - Poll for and display unread notification badges
 * -------------------------------------------------------
 */
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/store/ui-store';
import { useAuthStore } from '@/store/auth-store';
import { authService } from '@/services/api-auth';
import { apiClient } from '@/axios';
import { LayoutDashboard, FolderKanban, KanbanSquare, Settings, BellRing, LogOut, Menu, X, History, Ban, GitBranch } from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
}

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/workspaces', icon: FolderKanban, label: 'Workspaces' },
  { href: '/projects', icon: KanbanSquare, label: 'Projects' },
  { href: '/dependency-graph', icon: GitBranch, label: 'Dependency Graph' },
  { href: '/timeline', icon: History, label: 'Timeline' },
  { href: '/history', icon: History, label: 'History' },
  { href: '/blocked', icon: Ban, label: 'Blocked' },
];

const bottomItems = [
  { href: '/notifications', icon: BellRing, label: 'Notifications', badge: 0 },
  { href: '/settings', icon: Settings, label: 'Settings' },
];

export function Sidebar({ collapsed }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const logout = useAuthStore((s) => s.logout);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const res = await apiClient.get<{ success: boolean; data: { unreadCount: number } }>('/notifications/unread-count');
        if (res.success && res.data) setUnreadCount(res.data.unreadCount);
      } catch {}
    };
    fetchCount();
    const interval = setInterval(fetchCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const renderNavLink = (item: { href: string; icon: any; label: string; badge?: number }, key: string) => (
    <Link
      key={key}
      href={item.href}
      className={cn(
        'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
        pathname === item.href || pathname.startsWith(item.href + '/')
          ? 'bg-accent text-accent-foreground'
          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
      )}
    >
      <item.icon className="h-4 w-4 flex-shrink-0" />
      {!collapsed && <span className="flex-1">{item.label}</span>}
      {!collapsed && item.badge !== undefined && item.badge > 0 && (
        <span className="ml-auto text-xs bg-primary text-primary-foreground rounded-full px-1.5 py-0.5 min-w-[1.25rem] text-center">{item.badge}</span>
      )}
    </Link>
  );

  return (
    <>
      <button onClick={toggleSidebar} className="fixed top-4 left-4 z-50 lg:hidden p-2 rounded-md hover:bg-muted">
        {collapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
      </button>

      <aside className={`fixed top-4 left-4 z-40 h-[calc(100vh-2rem)] glass-panel rounded-[var(--radius)] transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'} hidden lg:block overflow-hidden`}>
        <div className="flex flex-col h-full">
          <div className={`flex items-center h-14 px-4 border-b border-border/60 ${collapsed ? 'justify-center' : ''}`}>
            {!collapsed && (
              <Link href="/dashboard" className="flex items-center space-x-2 font-semibold text-lg">
                <div className="bg-background/70 border border-border/60 rounded-md p-1 flex items-center justify-center">
                  <Image src="/favicon.png" alt="FlowIQ" width={28} height={28} className="rounded" />
                </div>
                <span className="text-primary">FlowIQ</span>
              </Link>
            )}
          </div>

          <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
            {navItems.map((item) => renderNavLink(item, item.href))}
          </nav>

          <div className={`border-t border-border/60 p-3 ${collapsed ? '' : 'space-y-1'}`}>
            {bottomItems.map((item) => renderNavLink(item.href === '/notifications' ? { ...item, badge: unreadCount } : item, item.href))}
            <button onClick={() => {
                logout();
                authService.logout().catch(() => {});
                router.replace('/login');
              }} className={cn(
              'flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors w-full',
              collapsed ? 'justify-center' : '',
            )}>
              <LogOut className="h-4 w-4 flex-shrink-0" />
              {!collapsed && <span>Logout</span>}
            </button>
          </div>
        </div>
      </aside>

      {collapsed && (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={toggleSidebar} />
      )}
    </>
  );
}
