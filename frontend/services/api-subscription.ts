/**
 * -------------------------------------------------------
 * File: api-subscription.ts
 *
 * Purpose:
 * API client service for billing and plan quota management.
 *
 * Responsibilities:
 * - Load current active subscription tier and limits
 * - Provide usage metrics (AI tokens, workspace storage, limits)
 * - Wrapper endpoints for billing upgrades and payment history
 * -------------------------------------------------------
 */
import { apiClient } from './api-client';

export type PlanType = 'free' | 'professional' | 'enterprise';

export type SubscriptionData = {
  plan: PlanType;
  status: string;
  renewalDate: string;
  aiCreditsRemaining: number;
  aiCreditsUsed: number;
  aiCreditsLimit: number;
  workspaceCount: number;
  workspaceStorageUsed: number;
  personalStorageUsed: number;
  workspaceProjectCount: number;
  createdAt: string;
};

export type UsageData = {
  plan: PlanType;
  status: string;
  renewalDate: string;
  workspace: { used: number; limit: number };
  workspaceProjects: { used: number; limit: number };
  workspaceStorage: { used: number; limit: number };
  personalStorage: { used: number; limit: number };
  aiCredits: { remaining: number; used: number; limit: number };
};

class SubscriptionService {
  async get(): Promise<SubscriptionData> {
    const res = await apiClient.get<{ success: boolean; data: SubscriptionData }>('/subscription');
    return res.data;
  }

  async getUsage(): Promise<UsageData> {
    const res = await apiClient.get<{ success: boolean; data: UsageData }>('/subscription/usage');
    return res.data;
  }

  async upgrade(plan: PlanType): Promise<SubscriptionData> {
    const res = await apiClient.post<{ success: boolean; data: SubscriptionData }>('/subscription/upgrade', { plan });
    return res.data;
  }

  async getPlans(): Promise<any> {
    const res = await apiClient.get<{ success: boolean; data: any }>('/subscription/plans');
    return res.data;
  }

  async getHistory(): Promise<any> {
    const res = await apiClient.get<{ success: boolean; data: any }>('/subscription/history');
    return res.data;
  }
}

export const subscriptionService = new SubscriptionService();
