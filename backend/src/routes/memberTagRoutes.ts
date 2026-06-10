import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/rbacMiddleware.js';
import * as memberTagController from '../controllers/memberTagController.js';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// GET /api/v1/member-tags - Get member tags list (with pagination and filters)
router.get(
  '/',
  requirePermission('member:read'),
  async (req: Request, res: Response) => {
    await memberTagController.getMemberTags(req, res);
  }
);

// GET /api/v1/member-tags/:id - Get member tag by ID
router.get(
  '/:id',
  requirePermission('member:read'),
  async (req: Request, res: Response) => {
    await memberTagController.getMemberTagById(req, res);
  }
);

// POST /api/v1/member-tags - Create new member tag
router.post(
  '/',
  requirePermission('member:create'),
  async (req: Request, res: Response) => {
    await memberTagController.createMemberTag(req, res);
  }
);

// PUT /api/v1/member-tags/:id - Update member tag
router.put(
  '/:id',
  requirePermission('member:update'),
  async (req: Request, res: Response) => {
    await memberTagController.updateMemberTag(req, res);
  }
);

// DELETE /api/v1/member-tags/:id - Delete member tag
router.delete(
  '/:id',
  requirePermission('member:delete'),
  async (req: Request, res: Response) => {
    await memberTagController.deleteMemberTag(req, res);
  }
);

// GET /api/v1/member-tags/member/:memberId - Get tags by member ID
router.get(
  '/member/:memberId',
  requirePermission('member:read'),
  async (req: Request, res: Response) => {
    await memberTagController.getMemberTagsByMemberId(req, res);
  }
);

// POST /api/v1/member-tags/member/:memberId - Add tag to member
router.post(
  '/member/:memberId',
  requirePermission('member:update'),
  async (req: Request, res: Response) => {
    await memberTagController.addTagToMember(req, res);
  }
);

// DELETE /api/v1/member-tags/member/:memberId/:tagId - Remove tag from member
router.delete(
  '/member/:memberId/:tagId',
  requirePermission('member:update'),
  async (req: Request, res: Response) => {
    await memberTagController.removeTagFromMember(req, res);
  }
);

export default router;
