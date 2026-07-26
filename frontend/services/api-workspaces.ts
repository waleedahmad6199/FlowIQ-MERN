/**
 * -------------------------------------------------------
 * File: api-workspaces.ts
 *
 * Purpose:
 * API client service for workspace data modeling and interactions.
 *
 * Responsibilities:
 * - List and filter accessible workspaces
 * - Expose endpoints for CRUD operations on workspaces
 * - Modify workspace member roles and privileges
 * -------------------------------------------------------
 */
import { apiClient } from '@/axios';
import { ApiResponse, Workspace, PaginationParams, PaginatedResponse, WorkspaceMember } from '@/types';

const baseQuery = (params?: PaginationParams) => ({
  params: {
    page: params?.page || 1,
    limit: params?.limit || 20,
    search: params?.search,
    sortBy: params?.sortBy || 'name',
    sortOrder: params?.sortOrder || 'asc',
  },
});

export const workspaceService = {
  list: async (params?: PaginationParams): Promise<ApiResponse<Workspace[]>> => {
    return apiClient.get<ApiResponse<Workspace[]>>('/workspaces/list', baseQuery(params));
  },
  get: async (id: string): Promise<ApiResponse<Workspace>> => {
    return apiClient.get<ApiResponse<Workspace>>(`/workspaces/${id}`);
  },
  create: async (name: string, description?: string): Promise<ApiResponse<Workspace>> => {
    return apiClient.post<ApiResponse<Workspace>>('/workspaces', { name, description });
  },
  update: async (data: Partial<Workspace>): Promise<ApiResponse<Workspace>> => {
    return apiClient.patch<ApiResponse<Workspace>>('/workspaces/update', data);
  },
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/workspaces/${id}`);
  },
  getMembers: async (workspaceId: string): Promise<ApiResponse<WorkspaceMember[]>> => {
    return apiClient.get<ApiResponse<WorkspaceMember[]>>(`/workspaces/${workspaceId}/members`);
  },
  updateMembership: async (workspaceId: string, userId: string, role: string): Promise<ApiResponse<void>> => {
    return apiClient.patch<ApiResponse<void>>(`/workspaces/membership`, { workspaceId, userId, role });
  },
  transferOwnership: async (workspaceId: string, newOwnerId: string): Promise<ApiResponse<void>> => {
    return apiClient.post<ApiResponse<void>>(`/workspaces/transfer-ownership`, { workspaceId, newOwnerId });
  },
};

export default workspaceService;
