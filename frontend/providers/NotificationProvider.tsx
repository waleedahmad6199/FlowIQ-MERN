/**
 * -------------------------------------------------------
 * File: NotificationProvider.tsx
 *
 * Purpose:
 * Wrapper provider for polling and managing unread notification counts.
 *
 * Responsibilities:
 * - Start a periodic polling interval for notifications when authenticated
 * - Load notification preferences into the Zustand store
 * - Update global UI states based on active notification counts
 * -------------------------------------------------------
 */
'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { apiClient } from '@/axios';
import { Notification } from '@/types';
import { useUIStore } from '@/store/ui-store';
import { useNotificationPrefsStore } from '@/store/notification-prefs-store';

interface NotificationProviderProps {
  children: React.ReactNode;
}

export function NotificationProvider({ children }: NotificationProviderProps) {
  const { user, isAuthenticated } = useAuthStore();
  const setActiveNotificationCount = useUIStore((s) => s.setActiveNotificationCount);

  const loadPrefs = useNotificationPrefsStore((s) => s.loadFromServer);

  useEffect(() => {
    if (!isAuthenticated || !user?.id) return;

    loadPrefs();

    const fetchNotifications = async () => {
      try {
        const response = await apiClient.get<Notification[]>(`/notifications?userId=${user.id}&limit=50`);
        setActiveNotificationCount(response.length);
      } catch (err) {
        console.error('Failed to fetch notifications', err);
      }
    };

    fetchNotifications();

    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [isAuthenticated, user?.id, loadPrefs]); // eslint-disable-line react-hooks/exhaustive-deps

  return <>{children}</>;
}
