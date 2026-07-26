/**
 * -------------------------------------------------------
 * File: api-projects.ts
 *
 * Purpose:
 * API client service for project CRUD operations.
 *
 * Responsibilities:
 * - Retrieve paginated lists of projects (optionally filtered by workspace)
 * - Expose endpoints for creating, updating, and deleting projects
 * - Handle nested resource queries (boards, columns, tasks, members)
 * -------------------------------------------------------
 */
import { apiClient } from '@/axios';
import { ApiResponse, Project, PaginationParams, PaginatedResponse, Column, Task } from '@/types';

const baseQuery = (params?: Partial<PaginationParams>) => ({
  params: {
    page: params?.page || 1,
    limit: params?.limit || 20,
    search: params?.search,
    sortBy: params?.sortBy || 'name',
    sortOrder: params?.sortOrder || 'asc',
  },
});

export const projectService = {
  list: async (params?: Partial<PaginationParams> & { workspaceId?: string }): Promise<ApiResponse<PaginatedResponse<Project>>> => {
    const query = baseQuery(params) as any;
    if (params?.workspaceId) {
      query.params.workspaceId = params.workspaceId;
    }
    return apiClient.get<ApiResponse<PaginatedResponse<Project>>>('/projects/list', query);
  },
  get: async (id: string): Promise<ApiResponse<Project>> => {
    return apiClient.get<ApiResponse<Project>>(`/projects/${id}`);
  },
  create: async (workspaceId: string | undefined, data: Partial<Project> & { aiAssist?: boolean }): Promise<ApiResponse<Project>> => {
    return apiClient.post<ApiResponse<Project>>('/projects', { workspaceId, ...data });
  },
  update: async (id: string, data: Partial<Project>): Promise<ApiResponse<Project>> => {
    return apiClient.patch<ApiResponse<Project>>(`/projects/${id}`, data);
  },
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/projects/${id}`);
  },
  getBoard: async (projectId: string): Promise<ApiResponse<any>> => {
    return apiClient.get(`/projects/${projectId}/board`);
  },
  updateBoard: async (projectId: string, columns: Column[]): Promise<void> => {
    await apiClient.patch(`/projects/${projectId}/board`, { columns });
  },
  getTasks: async (projectId: string): Promise<ApiResponse<Task[]>> => {
    return apiClient.get(`/projects/${projectId}/tasks`);
  },
  getMembers: async (projectId: string): Promise<ApiResponse<{ userId: string; name: string; email: string }[]>> => {
    return apiClient.get(`/projects/${projectId}/members`);
  },
};

export default projectService;
