/**
 * -------------------------------------------------------
 * File: task.routes.ts
 *
 * Purpose:
 * Comprehensive routing for task lifecycle and mutation operations.
 *
 * Responsibilities:
 * - Define CRUD endpoints for tasks
 * - Map complex interactions like assignments, AI generation, and dependencies
 * - Inject AI credit checks explicitly on generation endpoints
 * -------------------------------------------------------
 */
import { Router } from 'express';
import TaskController from '../controllers/task.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { checkAICredits } from '../middleware/subscription.middleware';

const router = Router();
const taskController = new TaskController();

router.use(authenticateToken);

router.post('/', (req, res) => taskController.createTask(req, res));
router.get('/list', (req, res) => taskController.getTasks(req, res));
router.get('/:id', (req, res) => taskController.getTask(req, res));
router.patch('/:id', (req, res) => taskController.updateTask(req, res));
router.delete('/:id', (req, res) => taskController.deleteTask(req, res));

router.post('/status', (req, res) => taskController.updateTaskStatus(req, res));
router.post('/comment', (req, res) => taskController.addComment(req, res));
router.get('/:id/comments', (req, res) => taskController.getTaskComments(req, res));
router.post('/subtask', (req, res) => taskController.addSubtask(req, res));
router.post('/archive', (req, res) => taskController.archiveTask(req, res));
router.post('/duplicate', (req, res) => taskController.duplicateTask(req, res));
router.post('/priority', (req, res) => taskController.updateTaskPriority(req, res));
router.post('/assign', (req, res) => taskController.assignTask(req, res));
router.get('/search', (req, res) => taskController.searchTasks(req, res));
router.post('/attachment', (req, res) => taskController.addAttachment(req, res));
router.post('/generate', checkAICredits, (req, res) => taskController.generateTasks(req, res));
router.post('/:id/reorder', (req, res) => taskController.reorderTask(req, res));
router.post('/:id/dependencies', (req, res) => taskController.addDependency(req, res));
router.delete('/:id/dependencies/:depId', (req, res) => taskController.removeDependency(req, res));
router.post('/:id/delay', (req, res) => taskController.setDelay(req, res));
router.delete('/:id/delay', (req, res) => taskController.clearDelay(req, res));
router.post('/board', (req, res) => taskController.moveTaskToBoard(req, res));

export default router;
