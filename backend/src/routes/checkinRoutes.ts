import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/rbacMiddleware.js';
import * as checkinController from '../controllers/checkinController.js';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// GET /api/v1/checkins - Get checkin list (with pagination and filters)
router.get(
  '/',
  requirePermission('checkin:read'),
  async (req: Request, res: Response) => {
    await checkinController.getCheckins(req, res);
  }
);

// GET /api/v1/checkins/stats - Get checkin statistics
router.get(
  '/stats',
  requirePermission('checkin:read'),
  async (req: Request, res: Response) => {
    await checkinController.getCheckinStats(req, res);
  }
);

// GET /api/v1/checkins/export - Export checkins to Excel
router.get(
  '/export',
  requirePermission('checkin:read'),
  async (req: Request, res: Response) => {
    await checkinController.exportCheckins(req, res);
  }
);

// GET /api/v1/checkins/:id - Get checkin by ID
router.get(
  '/:id',
  requirePermission('checkin:read'),
  async (req: Request, res: Response) => {
    await checkinController.getCheckinById(req, res);
  }
);

// POST /api/v1/checkins - Create new checkin
router.post(
  '/',
  requirePermission('checkin:create'),
  async (req: Request, res: Response) => {
    await checkinController.createCheckin(req, res);
  }
);

// DELETE /api/v1/checkins/:id - Delete checkin
router.delete(
  '/:id',
  requirePermission('checkin:delete'),
  async (req: Request, res: Response) => {
    await checkinController.deleteCheckin(req, res);
  }
);

export default router;
