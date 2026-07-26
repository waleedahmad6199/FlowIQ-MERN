/**
 * -------------------------------------------------------
 * File: task.service.ts
 *
 * Purpose:
 * Abstraction layer for mutating task records.
 *
 * Responsibilities:
 * - Wrap task repositories in unified business logic
 * - Present clean error handling for 'Not Found' scenarios
 * -------------------------------------------------------
 */
import { taskRepo } from "@/repositories/task.repo";

export const taskService = {
  /**
   * Spawns a new task document.
   */
  async create(payload: Record<string, unknown>) {
    return taskRepo.create(payload);
  },

  /**
   * Hydrates all tasks explicitly tied to a project boundary.
   */
  async findByProject(projectId: string) {
    return taskRepo.findByProjectId(projectId);
  },

  /**
   * Retrieves a precise task document, throwing if absent.
   */
  async findById(id: string) {
    const task = await taskRepo.findById(id);
    if (!task) throw Object.assign(new Error("Task not found"), { statusCode: 404 });
    return task;
  },

  /**
   * Splices partial updates onto a task model.
   */
  async update(id: string, payload: Record<string, unknown>) {
    return taskRepo.update(id, payload);
  },

  /**
   * Flushes a task completely from the system.
   */
  async remove(id: string) {
    return taskRepo.delete(id);
  },
};
