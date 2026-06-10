import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/rbacMiddleware.js';
import * as memberController from '../controllers/memberController.js';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// GET /api/v1/members - Get member list (with pagination and filters)
router.get(
  '/',
  requirePermission('member:read'),
  async (req: Request, res: Response) => {
    await memberController.getMembers(req, res);
  }
);

// GET /api/v1/members/card-types - Get member card types
// MUST be before /:id to avoid being captured as an ID
router.get(
  '/card-types',
  requirePermission('member:read'),
  async (req: Request, res: Response) => {
    await memberController.getCardTypes(req, res);
  }
);

// GET /api/v1/members/expiring - Get expiring members
// MUST be before /:id to avoid being captured as an ID
router.get(
  '/expiring',
  requirePermission('member:read'),
  async (req: Request, res: Response) => {
    await memberController.getExpiringMembers(req, res);
  }
);

// POST /api/v1/members/send-reminder - Send expiry reminder
// MUST be before /:id
router.post(
  '/send-reminder',
  requirePermission('member:update'),
  async (req: Request, res: Response) => {
    await memberController.sendExpiryReminder(req, res);
  }
);

// GET /api/v1/members/:id/transactions - Get member transactions
// MUST be before /:id to avoid being captured as an ID
router.get(
  '/:id/transactions',
  requirePermission('member:read'),
  async (req: Request, res: Response) => {
    await memberController.getMemberTransactions(req, res);
  }
);

// GET /api/v1/members/:id - Get member by ID
router.get(
  '/:id',
  requirePermission('member:read'),
  async (req: Request, res: Response) => {
    await memberController.getMemberById(req, res);
  }
);

// POST /api/v1/members - Create new member
router.post(
  '/',
  requirePermission('member:create'),
  async (req: Request, res: Response) => {
    await memberController.createMember(req, res);
  }
);

// PUT /api/v1/members/:id - Update member
router.put(
  '/:id',
  requirePermission('member:update'),
  async (req: Request, res: Response) => {
    await memberController.updateMember(req, res);
  }
);

// DELETE /api/v1/members/:id - Delete member
router.delete(
  '/:id',
  requirePermission('member:delete'),
  async (req: Request, res: Response) => {
    await memberController.deleteMember(req, res);
  }
);

export default router;
