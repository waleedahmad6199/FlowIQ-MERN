/**
 * -------------------------------------------------------
 * File: socket.ts
 *
 * Purpose:
 * Central manager for the Socket.IO connection lifecycle.
 *
 * Responsibilities:
 * - Boot up websockets using cached auth tokens
 * - Maintain auto-reconnection logic and presence states
 * - Provide typed subscription helpers for domain events (Tasks, Workspaces, Projects)
 * -------------------------------------------------------
 */
'use client';

import { io, type Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/auth-store';

const SOCKET_URL =
  (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_SOCKET_URL) ||
  'http://localhost:3001';

type TaskEventCallback = (data: unknown) => void;
type Unsubscribe = () => void;

export class SocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts = 5;

  /** Connect to the backend Socket.IO server. Idempotent. */
  async connect(): Promise<Socket> {
    if (this.socket?.connected) return this.socket;

    let token = useAuthStore.getState().accessToken;
    if (!token) {
      token = await new Promise<string>((resolve) => {
        const unsub = useAuthStore.subscribe((state) => {
          if (state.accessToken) {
            unsub();
            resolve(state.accessToken!);
          }
        });
      });
    }

    this.socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: this.maxReconnectAttempts,
      auth: { token },
    });

    return new Promise((resolve, reject) => {
      this.socket!.once('connect', () => {
        this.reconnectAttempts = 0;
        this.emitPresence(true);
        resolve(this.socket!);
      });

      this.socket!.once('connect_error', (err: Error) => {
        this.reconnectAttempts++;
        reject(err);
      });

      this.socket!.on('disconnect', (reason: string) => {
        console.warn(`[Socket] Disconnected: ${reason}`);
      });
    });
  }

  /** Disconnect and clean up. */
  disconnect(): void {
    if (!this.socket) return;
    this.emitPresence(false);
    this.socket.disconnect();
    this.socket = null;
  }

  /** Whether the socket is currently connected. */
  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  /** Low-level socket access for advanced use. */
  getSocket(): Socket | null {
    return this.socket;
  }

  // ── Presence ────────────────────────────────────────────────────────────────

  emitPresence(isOnline: boolean): void {
    this.socket?.emit('presence:update', { isOnline });
  }

  // ── Generic subscription helper ─────────────────────────────────────────────

  private subscribe(event: string, callback: TaskEventCallback): Unsubscribe {
    this.socket?.on(event, callback);
    return () => this.socket?.off(event, callback);
  }

  // ── Task events ─────────────────────────────────────────────────────────────

  onTaskCreated(cb: TaskEventCallback): Unsubscribe {
    return this.subscribe('task:created', cb);
  }

  onTaskUpdated(cb: TaskEventCallback): Unsubscribe {
    return this.subscribe('task:updated', cb);
  }

  onTaskDeleted(cb: TaskEventCallback): Unsubscribe {
    return this.subscribe('task:deleted', cb);
  }

  onTaskMoved(cb: TaskEventCallback): Unsubscribe {
    return this.subscribe('task:moved', cb);
  }

  onTaskAssigned(cb: TaskEventCallback): Unsubscribe {
    return this.subscribe('task:assigned', cb);
  }

  onTaskCommented(cb: TaskEventCallback): Unsubscribe {
    return this.subscribe('task:commented', cb);
  }

  onTaskAttachmentUploaded(cb: TaskEventCallback): Unsubscribe {
    return this.subscribe('task:attachment-uploaded', cb);
  }

  onTaskSubtaskCreated(cb: TaskEventCallback): Unsubscribe {
    return this.subscribe('task:subtask-created', cb);
  }

  onTaskReordered(cb: TaskEventCallback): Unsubscribe {
    return this.subscribe('task:reordered', cb);
  }

  // ── Workspace events ─────────────────────────────────────────────────────────

  joinWorkspace(workspaceId: string): void {
    this.socket?.emit('join:workspace', workspaceId);
  }

  leaveWorkspace(workspaceId: string): void {
    this.socket?.emit('leave:workspace', workspaceId);
  }

  onWorkspaceMessage(cb: (data: any) => void): Unsubscribe {
    return this.subscribe('workspace:message', cb);
  }

  onWorkspaceProjectCreated(cb: (data: any) => void): Unsubscribe {
    return this.subscribe('workspace:project-created', cb);
  }

  onWorkspaceMemberAdded(cb: (data: any) => void): Unsubscribe {
    return this.subscribe('workspace:member-added', cb);
  }

  onWorkspaceMemberRemoved(cb: (data: any) => void): Unsubscribe {
    return this.subscribe('workspace:member-removed', cb);
  }

  onWorkspaceFileUploaded(cb: (data: any) => void): Unsubscribe {
    return this.subscribe('workspace:file-uploaded', cb);
  }

  onWorkspaceFileDeleted(cb: (data: any) => void): Unsubscribe {
    return this.subscribe('workspace:file-deleted', cb);
  }

  // ── Project events ─────────────────────────────────────────────────────────

  joinProject(projectId: string): void {
    this.socket?.emit('join:project', projectId);
  }

  leaveProject(projectId: string): void {
    this.socket?.emit('leave:project', projectId);
  }

  onProjectFileUploaded(cb: (data: any) => void): Unsubscribe {
    return this.subscribe('project:file-uploaded', cb);
  }

  onProjectFileDeleted(cb: (data: any) => void): Unsubscribe {
    return this.subscribe('project:file-deleted', cb);
  }

  onProjectCommentAdded(cb: (data: any) => void): Unsubscribe {
    return this.subscribe('project:comment-added', cb);
  }
}

/** Singleton — one connection per app session. */
const socketService = new SocketService();
export default socketService;
