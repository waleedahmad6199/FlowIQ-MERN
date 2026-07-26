/**
 * -------------------------------------------------------
 * File: api-calendar.ts
 *
 * Purpose:
 * API client service for interacting with schedule and event endpoints.
 *
 * Responsibilities:
 * - Define types for calendar events (tasks, milestones, meetings)
 * - Expose endpoints to query event ranges or create new standalone events
 * -------------------------------------------------------
 */
import { apiClient } from '@/axios';
import { ApiResponse } from '@/types';

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time?: string;
  projectId?: string;
  type: 'task' | 'milestone' | 'meeting' | 'deadline';
}

export const calendarService = {
  getEvents: async (startDate: string, endDate: string): Promise<ApiResponse<CalendarEvent[]>> => {
    return apiClient.get<ApiResponse<CalendarEvent[]>>(`/calendar/events`, {
      params: { startDate, endDate },
    });
  },
  createEvent: async (data: Partial<CalendarEvent>): Promise<ApiResponse<CalendarEvent>> => {
    return apiClient.post<ApiResponse<CalendarEvent>>('/calendar/events', data);
  },
};

export default calendarService;
