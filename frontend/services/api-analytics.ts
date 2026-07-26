/**
 * -------------------------------------------------------
 * File: api-analytics.ts
 *
 * Purpose:
 * API client service for retrieving dashboard metrics and analytics.
 *
 * Responsibilities:
 * - Request top-level dashboard statistics
 * - Fetch task throughput and activity charts
 * -------------------------------------------------------
 */
import { apiClient } from '@/axios';
import { ApiResponse } from '@/types';

interface AnalyticsData {
  totalProjects: number;
  activeProjects: number;
  completedTasks: number;
  activeTasks: number;
  overdueTasks: number;
  teamSize: number;
  totalWorkspaces: number;
}

export const analyticsService = {
  getDashboard: async (): Promise<ApiResponse<AnalyticsData>> => {
    return apiClient.get<ApiResponse<AnalyticsData>>('/analytics/dashboard');
  },
  getTaskActivity: async (projectId?: string): Promise<ApiResponse<any[]>> => {
    const url = projectId ? `/analytics/tasks?projectId=${projectId}` : '/analytics/tasks';
    return apiClient.get(url);
  },
};

export default analyticsService;
