import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/rbacMiddleware.js';
import * as taskController from '../controllers/taskController.js';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// GET /api/v1/tasks - Get tasks list (with pagination and filters)
router.get(
  '/',
  requirePermission('task:read'),
  async (req: Request, res: Response) => {
    await taskController.getTasks(req, res);
  }
);

// GET /api/v1/tasks/:id - Get task by ID
router.get(
  '/:id',
  requirePermission('task:read'),
  async (req: Request, res: Response) => {
    await taskController.getTaskById(req, res);
  }
);

// POST /api/v1/tasks - Create new task
router.post(
  '/',
  requirePermission('task:create'),
  async (req: Request, res: Response) => {
    await taskController.createTask(req, res);
  }
);

// PUT /api/v1/tasks/:id - Update task
router.put(
  '/:id',
  requirePermission('task:update'),
  async (req: Request, res: Response) => {
    await taskController.updateTask(req, res);
  }
);

// DELETE /api/v1/tasks/:id - Delete task
router.delete(
  '/:id',
  requirePermission('task:delete'),
  async (req: Request, res: Response) => {
    await taskController.deleteTask(req, res);
  }
);

export default router;
