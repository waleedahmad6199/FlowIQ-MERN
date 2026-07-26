/**
 * -------------------------------------------------------
 * File: api-chat.ts
 *
 * Purpose:
 * API client service for global workspace chat functionality.
 *
 * Responsibilities:
 * - Load paginated chat history for a specific workspace
 * - Expose REST wrapper for sending new chat messages
 * -------------------------------------------------------
 */
import { apiClient } from '@/axios';
import { ApiResponse } from '@/types';

export interface ChatMessage {
  id: string;
  workspaceId: string;
  sender: string;
  senderName: string;
  content: string;
  createdAt: string;
}

interface PaginatedData<T> {
  data: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export const chatService = {
  getMessages: async (workspaceId: string): Promise<ApiResponse<PaginatedData<ChatMessage>>> => {
    return apiClient.get<ApiResponse<PaginatedData<ChatMessage>>>(`/chat/${workspaceId}`);
  },
  sendMessage: async (workspaceId: string, content: string, senderName?: string): Promise<ApiResponse<ChatMessage>> => {
    return apiClient.post<ApiResponse<ChatMessage>>(`/chat/${workspaceId}`, { content, senderName });
  },
};

export default chatService;
