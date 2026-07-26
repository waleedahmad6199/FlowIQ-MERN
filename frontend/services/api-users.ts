/**
 * -------------------------------------------------------
 * File: api-users.ts
 *
 * Purpose:
 * API client service for profile configuration and user directory queries.
 *
 * Responsibilities:
 * - Retrieve user lists via pagination
 * - Mutate user profiles, avatars, and history retention settings
 * - Handle user blocking/unblocking safety protocols
 * -------------------------------------------------------
 */
import { apiClient } from '@/axios';
import { ApiResponse, User, PaginationParams, PaginatedResponse } from '@/types';

const baseQuery = (params?: PaginationParams) => ({
  params: {
    page: params?.page || 1,
    limit: params?.limit || 20,
    search: params?.search,
    sortBy: params?.sortBy || 'name',
    sortOrder: params?.sortOrder || 'asc',
    ...params?.filter,
  },
});

export const userService = {
  list: async (params?: PaginationParams): Promise<ApiResponse<PaginatedResponse<User>>> => {
    return apiClient.get<ApiResponse<PaginatedResponse<User>>>('/users/list', baseQuery(params));
  },
  get: async (id: string): Promise<ApiResponse<User>> => {
    return apiClient.get<ApiResponse<User>>(`/users/${id}`);
  },
  update: async (data: Partial<User>): Promise<ApiResponse<User>> => {
    return apiClient.patch<ApiResponse<User>>('/users/update', data);
  },
  getProfile: async (): Promise<ApiResponse<User>> => {
    return apiClient.get<ApiResponse<User>>('/users/profile');
  },
  updateProfile: async (data: { firstName?: string; lastName?: string; username?: string }): Promise<ApiResponse<User>> => {
    return apiClient.put<ApiResponse<User>>('/users/profile', data);
  },
  updateAvatar: async (avatar: string): Promise<ApiResponse<User>> => {
    return apiClient.put<ApiResponse<User>>('/users/avatar', { avatar });
  },
  uploadAvatar: async (file: File): Promise<ApiResponse<any>> => {
    const formData = new FormData();
    formData.append('avatar', file);
    return apiClient.post<ApiResponse<any>>('/users/avatar-upload', formData);
  },
  deleteAccount: async (): Promise<ApiResponse<void>> => {
    return apiClient.delete<ApiResponse<void>>('/users/account');
  },
  getHistoryRetention: async (): Promise<ApiResponse<{ retention: number | null; updatedAt: string | null }>> => {
    return apiClient.get<ApiResponse<{ retention: number | null; updatedAt: string | null }>>('/users/history-retention');
  },
  setHistoryRetention: async (retention: number | null): Promise<ApiResponse<{ retention: number | null; updatedAt: string }>> => {
    return apiClient.put<ApiResponse<{ retention: number | null; updatedAt: string }>>('/users/history-retention', { retention });
  },
  blockUser: async (userId: string): Promise<ApiResponse<any>> => {
    return apiClient.post<ApiResponse<any>>('/users/block', { userId });
  },
  unblockUser: async (userId: string): Promise<ApiResponse<any>> => {
    return apiClient.post<ApiResponse<any>>('/users/unblock', { userId });
  },
  getBlockedUsers: async (): Promise<ApiResponse<BlockedUserEntry[]>> => {
    return apiClient.get<ApiResponse<BlockedUserEntry[]>>('/users/blocked');
  },
};

export type BlockedUserEntry = {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  blockedAt: string;
};

export default userService;
