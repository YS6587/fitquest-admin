import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/rbacMiddleware.js';
import * as notificationController from '../controllers/notificationController.js';

const router = Router();

// 应用认证中间件到所有路由
router.use(authenticateToken);

// GET /api/v1/notifications - 获取消息通知列表
router.get(
  '/',
  requirePermission('notification:read'),
  async (req: Request, res: Response) => {
    await notificationController.getNotifications(req, res);
  }
);

// GET /api/v1/notifications/unread-count - 获取未读消息数量
router.get(
  '/unread-count',
  requirePermission('notification:read'),
  async (req: Request, res: Response) => {
    await notificationController.getUnreadNotificationCount(req, res);
  }
);

// GET /api/v1/notifications/:id - 获取消息通知详情
router.get(
  '/:id',
  requirePermission('notification:read'),
  async (req: Request, res: Response) => {
    await notificationController.getNotificationById(req, res);
  }
);

// POST /api/v1/notifications - 创建消息通知
router.post(
  '/',
  requirePermission('notification:create'),
  async (req: Request, res: Response) => {
    await notificationController.createNotification(req, res);
  }
);

// PUT /api/v1/notifications/:id - 更新消息通知
router.put(
  '/:id',
  requirePermission('notification:update'),
  async (req: Request, res: Response) => {
    await notificationController.updateNotification(req, res);
  }
);

// POST /api/v1/notifications/:id/send - 发送消息通知
router.post(
  '/:id/send',
  requirePermission('notification:update'),
  async (req: Request, res: Response) => {
    await notificationController.sendNotification(req, res);
  }
);

// DELETE /api/v1/notifications/:id - 删除消息通知
router.delete(
  '/:id',
  requirePermission('notification:delete'),
  async (req: Request, res: Response) => {
    await notificationController.deleteNotification(req, res);
  }
);

export default router;