import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/rbacMiddleware.js';
import * as achievementController from '../controllers/achievementController.js';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// GET /api/v1/achievements - Get achievement list (with pagination and filters)
router.get(
  '/',
  requirePermission('achievement:read'),
  async (req: Request, res: Response) => {
    await achievementController.getAchievements(req, res);
  }
);

// GET /api/v1/achievements/:id - Get achievement by ID
router.get(
  '/:id',
  requirePermission('achievement:read'),
  async (req: Request, res: Response) => {
    await achievementController.getAchievementById(req, res);
  }
);

// POST /api/v1/achievements - Create new achievement
router.post(
  '/',
  requirePermission('achievement:create'),
  async (req: Request, res: Response) => {
    await achievementController.createAchievement(req, res);
  }
);

// PUT /api/v1/achievements/:id - Update achievement
router.put(
  '/:id',
  requirePermission('achievement:update'),
  async (req: Request, res: Response) => {
    await achievementController.updateAchievement(req, res);
  }
);

// DELETE /api/v1/achievements/:id - Delete achievement
router.delete(
  '/:id',
  requirePermission('achievement:delete'),
  async (req: Request, res: Response) => {
    await achievementController.deleteAchievement(req, res);
  }
);

export default router;
