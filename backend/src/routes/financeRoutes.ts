import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/rbacMiddleware.js';
import * as financeController from '../controllers/financeController.js';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// GET /api/v1/finance/income - Get income records list
router.get(
  '/income',
  requirePermission('finance:read'),
  async (req: Request, res: Response) => {
    await financeController.getIncomeRecords(req, res);
  }
);

// GET /api/v1/finance/expense - Get expense records list
router.get(
  '/expense',
  requirePermission('finance:read'),
  async (req: Request, res: Response) => {
    await financeController.getExpenseRecords(req, res);
  }
);

// POST /api/v1/finance/income - Create income record
router.post(
  '/income',
  requirePermission('finance:create'),
  async (req: Request, res: Response) => {
    await financeController.createIncomeRecord(req, res);
  }
);

// POST /api/v1/finance/expense - Create expense record
router.post(
  '/expense',
  requirePermission('finance:create'),
  async (req: Request, res: Response) => {
    await financeController.createExpenseRecord(req, res);
  }
);

// DELETE /api/v1/finance/income/:id - Delete income record
router.delete(
  '/income/:id',
  requirePermission('finance:delete'),
  async (req: Request, res: Response) => {
    await financeController.deleteIncomeRecord(req, res);
  }
);

// DELETE /api/v1/finance/expense/:id - Delete expense record
router.delete(
  '/expense/:id',
  requirePermission('finance:delete'),
  async (req: Request, res: Response) => {
    await financeController.deleteExpenseRecord(req, res);
  }
);

// GET /api/v1/finance/report - Get finance report
router.get(
  '/report',
  requirePermission('finance:read'),
  async (req: Request, res: Response) => {
    await financeController.getFinanceReport(req, res);
  }
);

export default router;
