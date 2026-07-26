/**
 * -------------------------------------------------------
 * File: api-invitations.ts
 *
 * Purpose:
 * API client service for handling workspace invitations.
 *
 * Responsibilities:
 * - Load all pending invitations for the current user
 * - Accept or reject specific invitations
 * -------------------------------------------------------
 */
import { apiClient } from '@/axios';
import { ApiResponse, Invitation } from '@/types';

export const invitationService = {
  listPending: async (): Promise<ApiResponse<Invitation[]>> => {
    return apiClient.get<ApiResponse<Invitation[]>>('/invitations/pending');
  },
  accept: async (id: string): Promise<ApiResponse<any>> => {
    return apiClient.post<ApiResponse<any>>(`/invitations/${id}/accept`);
  },
  reject: async (id: string): Promise<ApiResponse<any>> => {
    return apiClient.post<ApiResponse<any>>(`/invitations/${id}/reject`);
  },
};

export default invitationService;
