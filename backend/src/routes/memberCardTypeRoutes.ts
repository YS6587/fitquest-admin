import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/rbacMiddleware.js';
import * as memberCardTypeController from '../controllers/memberCardTypeController.js';

const router = Router();

// 应用认证中间件到所有路由
router.use(authenticateToken);

// GET /api/v1/member-card-types - 获取会员卡类型列表
router.get(
  '/',
  requirePermission('member:read'),
  async (req: Request, res: Response) => {
    await memberCardTypeController.getMemberCardTypes(req, res);
  }
);

// GET /api/v1/member-card-types/active - 获取活跃会员卡类型（用于下拉选择）
router.get(
  '/active',
  requirePermission('member:read'),
  async (req: Request, res: Response) => {
    await memberCardTypeController.getActiveMemberCardTypes(req, res);
  }
);

// GET /api/v1/member-card-types/:id - 获取会员卡类型详情
router.get(
  '/:id',
  requirePermission('member:read'),
  async (req: Request, res: Response) => {
    await memberCardTypeController.getMemberCardTypeById(req, res);
  }
);

// POST /api/v1/member-card-types - 创建会员卡类型
router.post(
  '/',
  requirePermission('member:create'),
  async (req: Request, res: Response) => {
    await memberCardTypeController.createMemberCardType(req, res);
  }
);

// PUT /api/v1/member-card-types/:id - 更新会员卡类型
router.put(
  '/:id',
  requirePermission('member:update'),
  async (req: Request, res: Response) => {
    await memberCardTypeController.updateMemberCardType(req, res);
  }
);

// DELETE /api/v1/member-card-types/:id - 删除会员卡类型
router.delete(
  '/:id',
  requirePermission('member:delete'),
  async (req: Request, res: Response) => {
    await memberCardTypeController.deleteMemberCardType(req, res);
  }
);

export default router;
