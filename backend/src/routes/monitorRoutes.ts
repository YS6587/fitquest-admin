import express from 'express';
import * as monitorController from '../controllers/monitorController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/rbacMiddleware.js';

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// 获取监督面板统计数据
router.get('/stats', requirePermission('monitor:read'), async (req, res) => {
  await monitorController.getMonitorStats(req, res);
});

// 获取实时活动日志
router.get('/activity', requirePermission('monitor:read'), async (req, res) => {
  await monitorController.getActivityLog(req, res);
});

// 兼容旧版 overview 路由（别名指向 stats）
router.get('/overview', requirePermission('monitor:read'), async (req, res) => {
  await monitorController.getMonitorStats(req, res);
});

export default router;
