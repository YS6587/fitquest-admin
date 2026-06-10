import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/rbacMiddleware.js';
import * as staffController from '../controllers/staffController.js';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// GET /api/v1/staff - Get staff list (with pagination and filters)
router.get(
  '/',
  requirePermission('staff:read'),
  async (req: Request, res: Response) => {
    await staffController.getStaffList(req, res);
  }
);

// GET /api/v1/staff/:id - Get staff by ID
router.get(
  '/:id',
  requirePermission('staff:read'),
  async (req: Request, res: Response) => {
    await staffController.getStaffById(req, res);
  }
);

// POST /api/v1/staff - Create new staff
router.post(
  '/',
  requirePermission('staff:create'),
  async (req: Request, res: Response) => {
    await staffController.createStaff(req, res);
  }
);

// PUT /api/v1/staff/:id - Update staff
router.put(
  '/:id',
  requirePermission('staff:update'),
  async (req: Request, res: Response) => {
    await staffController.updateStaff(req, res);
  }
);

// DELETE /api/v1/staff/:id - Delete staff
router.delete(
  '/:id',
  requirePermission('staff:delete'),
  async (req: Request, res: Response) => {
    await staffController.deleteStaff(req, res);
  }
);

// GET /api/v1/staff/:id/schedules - Get staff schedules
router.get(
  '/:id/schedules',
  requirePermission('staff:read'),
  async (req: Request, res: Response) => {
    await staffController.getStaffSchedules(req, res);
  }
);

// POST /api/v1/staff/:id/schedules - Create staff schedule
router.post(
  '/:id/schedules',
  requirePermission('staff:update'),
  async (req: Request, res: Response) => {
    await staffController.createStaffSchedule(req, res);
  }
);

// PUT /api/v1/staff/schedules/:scheduleId - Update staff schedule
router.put(
  '/schedules/:scheduleId',
  requirePermission('staff:update'),
  async (req: Request, res: Response) => {
    await staffController.updateStaffSchedule(req, res);
  }
);

// DELETE /api/v1/staff/schedules/:scheduleId - Delete staff schedule
router.delete(
  '/schedules/:scheduleId',
  requirePermission('staff:delete'),
  async (req: Request, res: Response) => {
    await staffController.deleteStaffSchedule(req, res);
  }
);

// POST /api/v1/staff/:id/schedules/copy-last-week - Copy last week schedules to current week
router.post(
  '/:id/schedules/copy-last-week',
  requirePermission('staff:update'),
  async (req: Request, res: Response) => {
    await staffController.copyLastWeekSchedule(req, res);
  }
);

export default router;
