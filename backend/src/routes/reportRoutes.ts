import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/rbacMiddleware.js';
import * as reportController from '../controllers/reportController.js';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// GET /api/v1/reports/dashboard - Get dashboard statistics
router.get(
  '/dashboard',
  requirePermission('report:read'),
  async (req: Request, res: Response) => {
    await reportController.getDashboardStats(req, res);
  }
);

// GET /api/v1/reports/member-growth - Get member growth report
router.get(
  '/member-growth',
  requirePermission('report:read'),
  async (req: Request, res: Response) => {
    await reportController.getMemberGrowthReport(req, res);
  }
);

// GET /api/v1/reports/income - Get income report
router.get(
  '/income',
  requirePermission('report:read'),
  async (req: Request, res: Response) => {
    await reportController.getIncomeReport(req, res);
  }
);

// GET /api/v1/reports/course-popularity - Get course popularity report
router.get(
  '/course-popularity',
  requirePermission('report:read'),
  async (req: Request, res: Response) => {
    await reportController.getCoursePopularityReport(req, res);
  }
);

// GET /api/v1/reports/checkin - Get checkin report
router.get(
  '/checkin',
  requirePermission('report:read'),
  async (req: Request, res: Response) => {
    await reportController.getCheckinReport(req, res);
  }
);

export default router;
