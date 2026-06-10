import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/rbacMiddleware.js';
import * as teamController from '../controllers/teamController.js';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// GET /api/v1/teams - Get team list (with pagination and filters)
router.get(
  '/',
  requirePermission('team:read'),
  async (req: Request, res: Response) => {
    await teamController.getTeams(req, res);
  }
);

// GET /api/v1/teams/:id - Get team by ID
router.get(
  '/:id',
  requirePermission('team:read'),
  async (req: Request, res: Response) => {
    await teamController.getTeamById(req, res);
  }
);

// POST /api/v1/teams - Create new team
router.post(
  '/',
  requirePermission('team:create'),
  async (req: Request, res: Response) => {
    await teamController.createTeam(req, res);
  }
);

// PUT /api/v1/teams/:id - Update team
router.put(
  '/:id',
  requirePermission('team:update'),
  async (req: Request, res: Response) => {
    await teamController.updateTeam(req, res);
  }
);

// DELETE /api/v1/teams/:id - Delete team
router.delete(
  '/:id',
  requirePermission('team:delete'),
  async (req: Request, res: Response) => {
    await teamController.deleteTeam(req, res);
  }
);

export default router;
