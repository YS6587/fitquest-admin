import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/rbacMiddleware.js';
import * as userController from '../controllers/userController.js';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// GET /api/v1/users - Get user list (with pagination and filters)
router.get(
  '/',
  requirePermission('user:read'),
  async (req: Request, res: Response) => {
    await userController.getUsers(req, res);
  }
);

// GET /api/v1/users/:id - Get user by ID
router.get(
  '/:id',
  requirePermission('user:read'),
  async (req: Request, res: Response) => {
    await userController.getUserById(req, res);
  }
);

// POST /api/v1/users - Create new user
router.post(
  '/',
  requirePermission('user:create'),
  async (req: Request, res: Response) => {
    await userController.createUser(req, res);
  }
);

// PUT /api/v1/users/:id - Update user
router.put(
  '/:id',
  requirePermission('user:update'),
  async (req: Request, res: Response) => {
    await userController.updateUser(req, res);
  }
);

// DELETE /api/v1/users/:id - Delete user
router.delete(
  '/:id',
  requirePermission('user:delete'),
  async (req: Request, res: Response) => {
    await userController.deleteUser(req, res);
  }
);

export default router;
