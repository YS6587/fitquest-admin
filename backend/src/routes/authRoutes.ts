import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import * as authController from '../controllers/authController.js';

const router = Router();

// POST /api/v1/auth/login
router.post('/login', async (req: Request, res: Response) => {
  await authController.login(req, res);
});

// POST /api/v1/auth/logout
router.post('/logout', async (req: Request, res: Response) => {
  await authController.logout(req, res);
});

// POST /api/v1/auth/refresh
router.post('/refresh', async (req: Request, res: Response) => {
  await authController.refreshToken(req, res);
});

// PUT /api/v1/auth/change-password
router.put(
  '/change-password',
  authenticateToken,
  async (req: Request, res: Response) => {
    await authController.changePassword(req, res);
  }
);

// GET /api/v1/auth/profile
router.get(
  '/profile',
  authenticateToken,
  async (req: Request, res: Response) => {
    await authController.getProfile(req, res);
  }
);

// PUT /api/v1/auth/profile
router.put(
  '/profile',
  authenticateToken,
  async (req: Request, res: Response) => {
    await authController.updateProfile(req, res);
  }
);

export default router;
