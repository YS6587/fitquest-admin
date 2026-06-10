import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/rbacMiddleware.js';
import { sequelize } from '../config/database.js';
import { successResponse, errorResponse, badRequestResponse } from '../utils/response.js';

const router = Router();

// 所有路由都需要认证
router.use(authenticateToken);

// GET /api/v1/redeems - 获取兑换审核列表
router.get(
  '/',
  requirePermission('product:read'),
  async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const pageSize = parseInt(req.query.pageSize as string) || 10;
      const offset = (page - 1) * pageSize;
      const status = req.query.status as string;

      const whereParts: string[] = [];
      if (status) whereParts.push(`rr.status = '${status}'`);
      const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : '';

      // 计数
      const countRows = await sequelize.query(
        `SELECT COUNT(*) as count FROM redeem_records rr ${whereClause}`,
        { type: 'SELECT' as any }
      ) as any[];
      const total = countRows[0]?.count || 0;

      // 列表（redeem_records 表已有 product_name/category/price，只需 JOIN users 获取用户名）
      const rows = await sequelize.query(
        `SELECT rr.id, rr.user_id, rr.product_id, rr.product_name, rr.category,
          rr.price, rr.status, rr.reviewed_by, rr.reviewed_at,
          rr.review_note, rr.created_at,
          u.name as user_name
        FROM redeem_records rr
        LEFT JOIN users u ON u.id = rr.user_id
        ${whereClause}
        ORDER BY rr.created_at DESC
        LIMIT ${pageSize} OFFSET ${offset}`,
        { type: 'SELECT' as any }
      ) as any[];

      const items = (rows || []).map((r: any) => ({
        id: r.id,
        userId: r.user_id,
        productId: r.product_id,
        productName: r.product_name || '未知商品',
        category: r.category || '',
        price: r.price || 0,
        status: r.status,
        reviewedBy: r.reviewed_by || '',
        reviewedAt: r.reviewed_at,
        reviewNote: r.review_note || '',
        createdAt: r.created_at,
        userName: r.user_name || '未知用户',
      }));

      successResponse(res, '获取成功', { items, total, page, pageSize }, 200);
    } catch (error: any) {
      console.error('[redeem] 获取审核列表失败:', error.message);
      errorResponse(res, error);
    }
  }
);

// POST /api/v1/redeems/review - 审核兑换
router.post(
  '/review',
  requirePermission('product:update'),
  async (req: Request, res: Response) => {
    try {
      const { redeemId, action, note } = req.body;

      if (!redeemId || !action) {
        badRequestResponse(res, '缺少必要参数 redeemId 和 action');
        return;
      }

      if (!['approved', 'rejected'].includes(action)) {
        badRequestResponse(res, 'action 必须为 approved 或 rejected');
        return;
      }

      if (action === 'rejected' && !note) {
        badRequestResponse(res, '拒绝时必须填写备注原因');
        return;
      }

      // 查询兑换记录
      const records = await sequelize.query(
        'SELECT * FROM redeem_records WHERE id = ?',
        { replacements: [redeemId], type: 'SELECT' as any }
      ) as any[];

      if (!records || records.length === 0) {
        errorResponse(res, new Error('兑换记录不存在'), 404);
        return;
      }

      const record = records[0];
      if (record.status !== 'pending') {
        errorResponse(res, new Error('该兑换已处理，无法重复审核'), 400);
        return;
      }

      // 获取当前用户信息（审核人）
      const reviewerId = (req as any).user?.id || null;

      if (action === 'approved') {
        await sequelize.query(
          `UPDATE redeem_records SET status = 'approved', reviewed_by = ?, review_note = ?, reviewed_at = NOW() WHERE id = ?`,
          { replacements: [reviewerId, note || '', redeemId], type: 'UPDATE' as any }
        );
      } else {
        await sequelize.query(
          `UPDATE redeem_records SET status = 'rejected', reviewed_by = ?, review_note = ?, reviewed_at = NOW() WHERE id = ?`,
          { replacements: [reviewerId, note, redeemId], type: 'UPDATE' as any }
        );
        // 拒绝时退还能量币
        await sequelize.query(
          `UPDATE users SET coins = coins + (SELECT p.price FROM products p INNER JOIN redeem_records rr ON rr.product_id = p.id WHERE rr.id = ?) WHERE id = (SELECT user_id FROM redeem_records WHERE id = ?)`,
          { replacements: [redeemId, redeemId], type: 'UPDATE' as any }
        );
      }

      successResponse(res, action === 'approved' ? '审核通过' : '已拒绝并退还能量币');
    } catch (error: any) {
      console.error('[redeem] 审核失败:', error.message);
      errorResponse(res, error);
    }
  }
);

// GET /api/v1/redeems/stats - 兑换统计
router.get(
  '/stats',
  requirePermission('product:read'),
  async (req: Request, res: Response) => {
    try {
      const countRows = await sequelize.query(
        `SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
          SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
          SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected
        FROM redeem_records`,
        { type: 'SELECT' as any }
      ) as any[];

      const stats = countRows[0] || { total: 0, pending: 0, approved: 0, rejected: 0 };

      successResponse(res, '获取成功', {
        total: stats.total || 0,
        pending: stats.pending || 0,
        approved: stats.approved || 0,
        rejected: stats.rejected || 0,
      });
    } catch (error: any) {
      console.error('[redeem] 获取统计失败:', error.message);
      errorResponse(res, error);
    }
  }
);

export default router;
