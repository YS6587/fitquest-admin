import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/rbacMiddleware.js';
import * as invitationController from '../controllers/invitationController.js';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// GET /api/v1/invitations - Get invitation list (with pagination and filters)
router.get(
  '/',
  requirePermission('invitation:read'),
  async (req: Request, res: Response) => {
    await invitationController.getInvitations(req, res);
  }
);

// GET /api/v1/invitations/:id - Get invitation by ID
router.get(
  '/:id',
  requirePermission('invitation:read'),
  async (req: Request, res: Response) => {
    await invitationController.getInvitationById(req, res);
  }
);

// PUT /api/v1/invitations/:id/status - Update invitation status
router.put(
  '/:id/status',
  requirePermission('invitation:update'),
  async (req: Request, res: Response) => {
    await invitationController.updateInvitationStatus(req, res);
  }
);

// DELETE /api/v1/invitations/:id - Delete invitation
router.delete(
  '/:id',
  requirePermission('invitation:delete'),
  async (req: Request, res: Response) => {
    await invitationController.deleteInvitation(req, res);
  }
);

export default router;
