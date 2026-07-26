/**
 * -------------------------------------------------------
 * File: api-notifications.ts
 *
 * Purpose:
 * API client service for interacting with in-app notifications.
 *
 * Responsibilities:
 * - Fetch the user's notification history
 * - Mark individual or all notifications as read
 * -------------------------------------------------------
 */
import { apiClient } from '@/axios';
import { ApiResponse, Notification } from '@/types';

const baseQuery = (userId: string) => ({ params: { userId } });

export const notificationService = {
  list: async (userId: string): Promise<ApiResponse<Notification[]>> => {
    return apiClient.get<ApiResponse<Notification[]>>(`/notifications`, baseQuery(userId));
  },
  markRead: async (ids: string[]): Promise<void> => {
    await apiClient.patch('/notifications/mark-read', { ids });
  },
  markAllRead: async (): Promise<void> => {
    await apiClient.post('/notifications/mark-all-read');
  },
};

export default notificationService;
