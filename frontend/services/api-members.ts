/**
 * -------------------------------------------------------
 * File: api-members.ts
 *
 * Purpose:
 * API client service for managing workspace membership.
 *
 * Responsibilities:
 * - Fetch a list of active members inside a workspace
 * - Expose endpoints to add (invite) or remove users from a workspace
 * -------------------------------------------------------
 */
import { apiClient } from '@/axios';
import { ApiResponse } from '@/types';

export interface WorkspaceMemberItem {
  memberId: string;
  userId: string;
  name: string;
  email: string;
  username: string;
  role: string;
  status: string;
  joinedAt: string;
}

export const memberService = {
  list: async (workspaceId: string): Promise<ApiResponse<WorkspaceMemberItem[]>> => {
    return apiClient.get<ApiResponse<WorkspaceMemberItem[]>>(`/workspaces/${workspaceId}/members`);
  },
  add: async (workspaceId: string, email?: string, username?: string, role?: string): Promise<ApiResponse<any>> => {
    return apiClient.post<ApiResponse<any>>('/workspaces/members/add', { workspaceId, email, username, role });
  },
  remove: async (workspaceId: string, userId: string): Promise<ApiResponse<any>> => {
    return apiClient.post<ApiResponse<any>>('/workspaces/members/remove', { workspaceId, userId });
  },
};

export default memberService;
