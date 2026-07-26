/**
 * -------------------------------------------------------
 * File: task.repo.ts
 *
 * Purpose:
 * Data access logic specifically tailored to Tasks.
 *
 * Responsibilities:
 * - Abstract nested document mutations like comments and subtasks
 * - Provide targeted queries like workspace/project boundaries
 * -------------------------------------------------------
 */
import { BaseRepository } from "./base.repo";
import TaskModel from "../schemas/task.schema";

export class TaskRepository extends BaseRepository<any> {
  constructor() { super(TaskModel); }

  /**
   * Fetches all tasks explicitly linked to a given project ID.
   */
  async findByProjectId(projectId: string) {
    return this.model.find?.({ projectId }).exec?.() ?? [];
  }

  /**
   * Fetches all tasks mapping to an array of project IDs.
   */
  async findByProjectIds(ids: string[]) {
    return this.model.find?.({ projectId: { $in: ids } }).exec?.() ?? [];
  }

  /**
   * Hydrates all non-deleted tasks assigned to a specific user.
   */
  async findActiveTasks(userId: string) {
    return this.model.find?.({ assignees: userId, deletedAt: null }).exec?.() ?? [];
  }

  /**
   * Mutates the task status to archived.
   */
  async archive(taskId: string) {
    return this.model.findByIdAndUpdate?.(taskId, { status: 'archived' }).exec?.();
  }

  /**
   * Stub for duplicating task schemas.
   */
  async duplicate(_taskId: string) {
    return null;
  }

  /**
   * Appends a comment to the task's discussion thread.
   */
  async addComment(userId: string, taskId: string, content: string) {
    return this.model.findByIdAndUpdate?.(taskId, { $push: { comments: { content, author: userId, createdAt: new Date() } } }, { new: true }).exec?.();
  }

  /**
   * Moves a task to a different operational status/board column.
   */
  async updateStatus(_userId: string, taskId: string, status: string) {
    return this.model.findByIdAndUpdate?.(taskId, { status }).exec?.();
  }

  /**
   * Embeds a nested subtask under a primary objective.
   */
  async addSubtask(_userId: string, taskId: string, name: string, assignedTo?: string) {
    return this.model.findByIdAndUpdate?.(taskId, { $push: { subtasks: { name, assignedTo } } }).exec?.();
  }

  /**
   * Assigns a task to a distinct workflow board.
   */
  async moveToBoard(_userId: string, taskId: string, boardId: string, _projectId: string) {
    return this.model.findByIdAndUpdate?.(taskId, { boardId }).exec?.();
  }

  /**
   * Executes a text-based search across indexed task fields.
   */
  async search(_userId: string, _projectId: string, query: unknown) {
    return this.model.find?.({ $text: { $search: String(query) } }).exec?.() ?? [];
  }

  /**
   * Appends an external file reference array to the task model.
   */
  async addAttachment(_userId: string, taskId: string, filename: string, path: string, size: number) {
    return this.model.findByIdAndUpdate?.(taskId, { $push: { attachments: { filename, path, size } } }).exec?.();
  }

  /**
   * Sets the visual priority state.
   */
  async updatePriority(_userId: string, taskId: string, priority: string) {
    return this.model.findByIdAndUpdate?.(taskId, { priority }).exec?.();
  }

  /**
   * Modifies the array of assignees mapping to a task.
   */
  async assign(_userId: string, taskId: string, assignees: string[]) {
    return this.model.findByIdAndUpdate?.(taskId, { assignees }).exec?.();
  }
}

export const taskRepo = new TaskRepository();
export default TaskRepository;
