/**
 * -------------------------------------------------------
 * File: api-project-comments.ts
 *
 * Purpose:
 * API client service for project-level chat and comment threads.
 *
 * Responsibilities:
 * - List all comments attached to a specific project
 * - Post new comments to a project's discussion feed
 * -------------------------------------------------------
 */
import { apiClient } from '@/axios';
import { ApiResponse, Comment } from '@/types';

export const projectCommentService = {
  add: async (projectId: string, content: string): Promise<ApiResponse<Comment>> => {
    return apiClient.post<ApiResponse<Comment>>('/project-comments', { projectId, content });
  },
  list: async (projectId: string): Promise<ApiResponse<Comment[]>> => {
    return apiClient.get<ApiResponse<Comment[]>>(`/project-comments/${projectId}`);
  },
};

export default projectCommentService;
