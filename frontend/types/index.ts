/**
 * -------------------------------------------------------
 * File: index.ts (Types)
 *
 * Purpose:
 * Core TypeScript definitions for frontend data entities.
 *
 * Responsibilities:
 * - Define domain models mapping to API schemas (User, Project, Task, etc.)
 * - Provide common utility types like `ApiResponse` and `PaginationParams`
 * -------------------------------------------------------
 */
export type User = {
  id: string;
  email: string;
  name: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  avatar?: string | null;
  role: UserRole;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
};

export type UserRole = 'owner' | 'admin' | 'member';

export type Project = {
  id: string;
  name: string;
  description?: string;
  workspaceId: string;
  workspaceName?: string;
  owner: User;
  members: WorkspaceMember[];
  board?: Board;
  status: 'active' | 'archived' | 'deleted';
  restricted: boolean;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Workspace = {
  id: string;
  name: string;
  description?: string;
  owner: User;
  members: WorkspaceMember[];
  projects: Project[];
  createdAt: string;
  updatedAt: string;
};

export type WorkspaceMember = {
  userId: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  joinedAt: string;
};

export type Board = {
  id: string;
  name: string;
  projectId: string;
  columns: Column[];
  createdAt: string;
  updatedAt: string;
};

export type Column = {
  id: string;
  boardId: string;
  name: string;
  tasks: Task[];
  position: number;
};

export type Task = {
  id: string;
  name: string;
  description: string;
  project: string;
  board?: string;
  assignees: string[];
  comments?: any[];
  status: 'todo' | 'in_progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dependencies?: { taskId: string; dependencyType: string }[];
  delayedAt?: string | null;
  isDelayed?: boolean;
  order?: number;
  dueDate?: string | null;
  startDate?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Comment = {
  id: string;
  taskId?: string;
  projectId?: string;
  userId: string;
  userName: string;
  content: string;
  createdAt: string;
};

export type Notification = {
  id: string;
  userId: string;
  type: 'task' | 'comment' | 'mention' | 'assignment' | 'system' | 'workspace_invite' | 'invitation_response';
  title: string;
  message?: string;
  read: boolean;
  link?: string;
  createdAt: string;
};

export type WorkspaceFile = {
  id: string;
  workspaceId: string;
  uploadedBy: { id: string; name: string };
  originalName: string;
  mimeType: string;
  size: number;
  createdAt: string;
};

export type Invitation = {
  id: string;
  workspaceId: string;
  workspaceName: string;
  inviter: {
    id: string;
    name: string;
  };
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
};

export type PaginationParams = {
  page: number;
  limit: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  filter?: Record<string, unknown>;
};

export type PaginatedResponse<T> = {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  pagination?: PaginatedResponse<T>;
}
