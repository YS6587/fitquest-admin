import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/rbacMiddleware.js';
import * as courseController from '../controllers/courseController.js';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// GET /api/v1/courses/course-types - Get course types list
router.get(
  '/course-types',
  requirePermission('course:read'),
  async (req: Request, res: Response) => {
    await courseController.getCourseTypes(req, res);
  }
);

// GET /api/v1/courses - Get courses list (with pagination and filters)
router.get(
  '/',
  requirePermission('course:read'),
  async (req: Request, res: Response) => {
    await courseController.getCourses(req, res);
  }
);

// GET /api/v1/courses/:id - Get course by ID
router.get(
  '/:id',
  requirePermission('course:read'),
  async (req: Request, res: Response) => {
    await courseController.getCourseById(req, res);
  }
);

// POST /api/v1/courses - Create new course
router.post(
  '/',
  requirePermission('course:create'),
  async (req: Request, res: Response) => {
    await courseController.createCourse(req, res);
  }
);

// PUT /api/v1/courses/:id - Update course
router.put(
  '/:id',
  requirePermission('course:update'),
  async (req: Request, res: Response) => {
    await courseController.updateCourse(req, res);
  }
);

// DELETE /api/v1/courses/:id - Delete course
router.delete(
  '/:id',
  requirePermission('course:delete'),
  async (req: Request, res: Response) => {
    await courseController.deleteCourse(req, res);
  }
);

// GET /api/v1/courses/:id/bookings - Get course bookings
router.get(
  '/:id/bookings',
  requirePermission('course:read'),
  async (req: Request, res: Response) => {
    await courseController.getCourseBookings(req, res);
  }
);

// POST /api/v1/courses/:id/checkin - Check-in course
router.post(
  '/:id/checkin',
  requirePermission('course:update'),
  async (req: Request, res: Response) => {
    await courseController.checkinCourse(req, res);
  }
);

// POST /api/v1/courses/:id/cancel - Cancel course
router.post(
  '/:id/cancel',
  requirePermission('course:update'),
  async (req: Request, res: Response) => {
    await courseController.cancelCourse(req, res);
  }
);

// POST /api/v1/courses/:id/reschedule - Reschedule course
router.post(
  '/:id/reschedule',
  requirePermission('course:update'),
  async (req: Request, res: Response) => {
    await courseController.rescheduleCourse(req, res);
  }
);

export default router;
