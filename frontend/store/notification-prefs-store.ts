/**
 * -------------------------------------------------------
 * File: notification-prefs-store.ts
 *
 * Purpose:
 * Zustand state manager for user notification settings.
 *
 * Responsibilities:
 * - Retain local copies of notification configuration
 * - Hydrate state dynamically from backend API requests
 * - Commit changed preferences directly via implicit background PUT requests
 * -------------------------------------------------------
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient } from '@/axios';

export interface NotificationPrefs {
  emailTaskAssigned:  boolean;
  emailComments:      boolean;
  emailMentions:      boolean;
  emailDigest:        boolean;
  pushTaskAssigned:   boolean;
  pushComments:       boolean;
  pushMentions:       boolean;
  inAppAll:           boolean;
}

interface NotificationPrefsState extends NotificationPrefs {
  loaded: boolean;
  setPref: (key: keyof NotificationPrefs, value: boolean) => void;
  loadFromServer: () => Promise<void>;
}

const defaults: NotificationPrefs = {
  emailTaskAssigned: true,
  emailComments:     true,
  emailMentions:     true,
  emailDigest:       false,
  pushTaskAssigned:  true,
  pushComments:      false,
  pushMentions:      true,
  inAppAll:          true,
};

export const useNotificationPrefsStore = create<NotificationPrefsState>()(
  persist(
    (set) => ({
      ...defaults,
      loaded: false,
      setPref: (key, value) => {
        set({ [key]: value });
        apiClient.put('/users/notification-prefs', { [key]: value }).catch(() => {});
      },
      loadFromServer: async () => {
        try {
          const res = await apiClient.get<{ success: boolean; data: NotificationPrefs }>('/users/notification-prefs');
          if (res.success && res.data) {
            set({ ...res.data, loaded: true });
          }
        } catch {
          set({ loaded: true });
        }
      },
    }),
    { name: 'notification-prefs' },
  ),
);
