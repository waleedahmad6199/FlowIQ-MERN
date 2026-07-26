/**
 * -------------------------------------------------------
 * File: api-file-uploads.ts
 *
 * Purpose:
 * API client service managing file uploads and downloads.
 *
 * Responsibilities:
 * - Wrap `multipart/form-data` requests for attaching files to workspaces or projects
 * - Handle secure file downloads by injecting JWT tokens into direct fetch requests
 * - Expose endpoints for listing and deleting attached files
 * -------------------------------------------------------
 */
import { apiClient } from '@/axios';
import { useAuthStore } from '@/store/auth-store';
import { ApiResponse, WorkspaceFile } from '@/types';

const baseUrl = process.env.NEXT_PUBLIC_API_URL || '';

export const fileService = {
  uploadWorkspaceFile: async (workspaceId: string, file: File): Promise<ApiResponse<WorkspaceFile>> => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(`/workspaces/${workspaceId}/files`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
    });
  },
  listWorkspaceFiles: async (workspaceId: string): Promise<ApiResponse<WorkspaceFile[]>> => {
    return apiClient.get(`/workspaces/${workspaceId}/files`);
  },
  uploadProjectFile: async (projectId: string, file: File): Promise<ApiResponse<WorkspaceFile>> => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(`/projects/${projectId}/files`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
    });
  },
  listProjectFiles: async (projectId: string): Promise<ApiResponse<WorkspaceFile[]>> => {
    return apiClient.get(`/projects/${projectId}/files`);
  },
  downloadFile: async (fileId: string, scope: 'workspaces' | 'projects' = 'workspaces'): Promise<void> => {
    const token = useAuthStore.getState().accessToken;
    const res = await fetch(`${baseUrl}/${scope}/files/download/${fileId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Download failed');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const disposition = res.headers.get('Content-Disposition');
    const match = disposition?.match(/filename="?(.+?)"?$/);
    a.download = match?.[1] || 'file';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },
  deleteWorkspaceFile: async (fileId: string): Promise<ApiResponse<void>> => {
    return apiClient.delete(`/workspaces/files/${fileId}`);
  },
  deleteProjectFile: async (fileId: string): Promise<ApiResponse<void>> => {
    return apiClient.delete(`/projects/files/${fileId}`);
  },
};

export default fileService;
