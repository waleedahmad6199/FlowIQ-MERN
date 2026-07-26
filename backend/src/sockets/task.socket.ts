/**
 * -------------------------------------------------------
 * File: task.socket.ts
 *
 * Purpose:
 * Socket.IO handler specifically for task-related real-time events.
 *
 * Responsibilities:
 * - Define task events (creation, update, deletion, assignment, etc.)
 * - Provide typed emitter methods for controllers/services to broadcast changes
 * - Manage user-level subscription rooms and disconnections
 * -------------------------------------------------------
 */
import { Server, Socket } from "socket.io";

interface TaskSocketEventMap {
  "task:created": [taskId: string, taskData: any];
  "task:updated": [taskId: string, updateData: Partial<any>];
  "task:deleted": [taskId: string, taskSummary?: any];
  "task:moved": [taskId: string, oldStatus: string, newStatus: string];
  "task:assigned": [taskId: string, assigneeIds: string[]];
  "task:commented": [taskId: string, commentData: any];
  "task:attachment-uploaded": [taskId: string, attachmentMeta: any];
  "task:subtask-created": [parentTaskId: string, subtaskData: any];
  "task:reordered": [boardId: string, taskIds: string[]];
}

export class TaskSocketHandler {
  private io: Server;

  constructor(io: Server) {
    this.io = io;
  }

  handleConnection(socket: Socket): void {
    const userId = socket.handshake.auth.userId;

    if (!userId) {
      socket.disconnect();
      return;
    }

    (socket as any).userId = userId;
    (socket as any).connectedAt = new Date().toISOString();

    console.log(`[Socket] User ${userId} connected`);

    socket.on("task:subscribe", () => {
      this.io.to(userId).emit("client:any");
    });

    socket.on("task:unsubscribe", () => {
      this.io.to(userId).emit("client:any");
    });
  }

  emitTaskCreated(taskId: string, taskData: any): void {
    this.io.emit("task:created", { taskId, ...taskData });
  }

  emitTaskUpdated(taskId: string, updateData: Partial<any>): void {
    this.io.emit("task:updated", { taskId, ...updateData, updatedAt: new Date().toISOString() });
  }

  emitTaskDeleted(taskId: string, taskSummary?: any): void {
    this.io.emit("task:deleted", { taskId, ...taskSummary });
  }

  emitTaskMoved(taskId: string, oldStatus: string, newStatus: string): void {
    this.io.emit("task:moved", { taskId, oldStatus, newStatus, movedAt: new Date().toISOString() });
  }

  emitTaskAssigned(taskId: string, assigneeIds: string[]): void {
    this.io.emit("task:assigned", { taskId, assigneeIds, assignedAt: new Date().toISOString() });
  }

  emitTaskCommented(taskId: string, commentData: any): void {
    this.io.emit("task:commented", { taskId, ...commentData, postedAt: new Date().toISOString() });
  }

  emitTaskAttachmentUploaded(taskId: string, attachmentMeta: any): void {
    this.io.emit("task:attachment-uploaded", { taskId, ...attachmentMeta, uploadedAt: new Date().toISOString() });
  }

  emitTaskSubtaskCreated(parentTaskId: string, subtaskData: any): void {
    this.io.emit("task:subtask-created", { parentTaskId, ...subtaskData, createdAt: new Date().toISOString() });
  }

  emitTaskReordered(boardId: string, taskIds: string[]): void {
    this.io.emit("task:reordered", { boardId, taskIds, reorderedAt: new Date().toISOString() });
  }

  disconnectUser(userId: string): void {
    // Get all sockets in the user room and disconnect them individually
    this.io.in(`user:${userId}`).disconnectSockets(true);
    console.log(`[Socket] User ${userId} disconnected`);
  }

  getActiveClientCount(): number {
    return this.io.engine.clientsCount;
  }

  emitPresence(userId: string, isOnline: boolean, extra?: Record<string, any>): void {
    this.io.emit("presence:updated", { userId, isOnline, ...extra, timestamp: new Date().toISOString() });
  }

  emitNotification(userId: string, notificationData: any): void {
    this.io.to(userId).emit("notification:new", notificationData);
  }
}

export default TaskSocketHandler;
