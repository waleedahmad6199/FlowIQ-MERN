/**
 * -------------------------------------------------------
 * File: api-tasks.ts
 *
 * Purpose:
 * API client service for task lifecycle management.
 *
 * Responsibilities:
 * - Paginate tasks globally or within specific projects
 * - Handle complex task operations (AI generation, reordering, dependencies)
 * - Support task-level comment feeds and status updates
 * -------------------------------------------------------
 */
import { apiClient } from '@/axios';
import { ApiResponse, Task, PaginationParams, PaginatedResponse, Comment } from '@/types';

const baseQuery = (params?: PaginationParams) => ({
  params: {
    page: params?.page || 1,
    limit: params?.limit || 20,
    search: params?.search,
    sortBy: params?.sortBy || 'createdAt',
    sortOrder: params?.sortOrder || 'desc',
  },
});

export const taskService = {
  list: async (projectId?: string): Promise<ApiResponse<PaginatedResponse<Task>>> => {
    const params = projectId ? { params: { projectId } } : {};
    return apiClient.get<ApiResponse<PaginatedResponse<Task>>>('/tasks/list', params);
  },
  get: async (id: string): Promise<ApiResponse<Task>> => {
    return apiClient.get<ApiResponse<Task>>(`/tasks/${id}`);
  },
  create: async (data: { name: string; project: string; description?: string; priority?: string; status?: string; assignees?: string[] }): Promise<ApiResponse<Task>> => {
    return apiClient.post<ApiResponse<Task>>('/tasks', data);
  },
  update: async (id: string, data: Partial<Task>): Promise<ApiResponse<Task>> => {
    return apiClient.patch<ApiResponse<Task>>(`/tasks/${id}`, data);
  },
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/tasks/${id}`);
  },
  updateStatus: async (taskId: string, status: string): Promise<ApiResponse<Task>> => {
    return apiClient.post<ApiResponse<Task>>('/tasks/status', { taskId, status });
  },
  addComment: async (taskId: string, content: string): Promise<ApiResponse<Comment>> => {
    return apiClient.post<ApiResponse<Comment>>('/tasks/comment', { taskId, content });
  },
  getComments: async (taskId: string): Promise<ApiResponse<Comment[]>> => {
    return apiClient.get<ApiResponse<Comment[]>>(`/tasks/${taskId}/comments`);
  },
  generate: async (description: string, projectId?: string): Promise<ApiResponse<any>> => {
    return apiClient.post<ApiResponse<any>>('/tasks/generate', { description, projectId });
  },
  reorder: async (id: string, newOrder: number): Promise<ApiResponse<Task[]>> => {
    return apiClient.post<ApiResponse<Task[]>>(`/tasks/${id}/reorder`, { newOrder });
  },
  addDependency: async (id: string, taskId: string, dependencyType?: string): Promise<ApiResponse<Task>> => {
    return apiClient.post<ApiResponse<Task>>(`/tasks/${id}/dependencies`, { taskId, dependencyType });
  },
  removeDependency: async (id: string, depId: string): Promise<ApiResponse<Task>> => {
    return apiClient.delete<ApiResponse<Task>>(`/tasks/${id}/dependencies/${depId}`);
  },
  setDelay: async (id: string): Promise<ApiResponse<Task>> => {
    return apiClient.post<ApiResponse<Task>>(`/tasks/${id}/delay`);
  },
  clearDelay: async (id: string): Promise<ApiResponse<Task>> => {
    return apiClient.delete<ApiResponse<Task>>(`/tasks/${id}/delay`);
  },
};

export default taskService;
