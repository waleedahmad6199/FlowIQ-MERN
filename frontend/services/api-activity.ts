/**
 * -------------------------------------------------------
 * File: api-activity.ts
 *
 * Purpose:
 * API client service for fetching workspace/project activity logs.
 *
 * Responsibilities:
 * - Define types for Activity records and list responses
 * - Expose `activityService.list` to retrieve paginated audit logs
 * -------------------------------------------------------
 */
import { apiClient } from '@/axios';

export interface ActivityItem {
  id: string;
  entityType: 'project' | 'task' | 'workspace_file' | 'project_file';
  entityId: string;
  entityName: string;
  action: 'created' | 'updated' | 'deleted' | 'uploaded' | 'downloaded';
  user: {
    id: string;
    name: string;
  };
  project: string | null;
  details: string;
  createdAt: string;
}

export interface ActivityListResponse {
  success: boolean;
  data: ActivityItem[];
  total: number;
  limit: number;
  offset: number;
}

export const activityService = {
  list: async (params?: { projectId?: string; entityType?: string; limit?: number; offset?: number }): Promise<ActivityListResponse> => {
    return apiClient.get<ActivityListResponse>('/activities', { params });
  },
};
