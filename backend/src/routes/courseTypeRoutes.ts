import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/rbacMiddleware.js';
import * as courseTypeController from '../controllers/courseTypeController.js';

const router = Router();

// 应用认证中间件到所有路由
router.use(authenticateToken);

// GET /api/v1/course-types - 获取课程类型列表
router.get(
  '/',
  requirePermission('course:read'),
  async (req: Request, res: Response) => {
    await courseTypeController.getCourseTypes(req, res);
  }
);

// GET /api/v1/course-types/active - 获取活跃课程类型（用于下拉选择）
router.get(
  '/active',
  requirePermission('course:read'),
  async (req: Request, res: Response) => {
    await courseTypeController.getActiveCourseTypes(req, res);
  }
);

// GET /api/v1/course-types/:id - 获取课程类型详情
router.get(
  '/:id',
  requirePermission('course:read'),
  async (req: Request, res: Response) => {
    await courseTypeController.getCourseTypeById(req, res);
  }
);

// POST /api/v1/course-types - 创建课程类型
router.post(
  '/',
  requirePermission('course:create'),
  async (req: Request, res: Response) => {
    await courseTypeController.createCourseType(req, res);
  }
);

// PUT /api/v1/course-types/:id - 更新课程类型
router.put(
  '/:id',
  requirePermission('course:update'),
  async (req: Request, res: Response) => {
    await courseTypeController.updateCourseType(req, res);
  }
);

// DELETE /api/v1/course-types/:id - 删除课程类型
router.delete(
  '/:id',
  requirePermission('course:delete'),
  async (req: Request, res: Response) => {
    await courseTypeController.deleteCourseType(req, res);
  }
);

export default router;
