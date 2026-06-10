import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import * as gymSettingController from '../controllers/gymSettingController.js';

const router = Router();

// 所有路由都需要认证
router.use(authenticateToken);

// GET /api/v1/gym-settings - 获取场馆设置
router.get(
  '/',
  async (req: Request, res: Response) => {
    await gymSettingController.getGymSetting(req, res);
  }
);

// PUT /api/v1/gym-settings - 保存或更新场馆设置
router.put(
  '/',
  async (req: Request, res: Response) => {
    await gymSettingController.saveGymSetting(req, res);
  }
);

export default router;
