import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config/jwt.js';
import { User, Role, Permission } from '../models/index.js';
import { unauthorizedResponse } from '../utils/response.js';

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        username: string;
        role: string;
        roleId: number;
        permissions: string[];
      };
    }
  }
}

export async function authenticateToken(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // "Bearer TOKEN"

    if (!token) {
      unauthorizedResponse(res, 'Access token is required');
      return;
    }

    // Verify token
    const decoded = jwt.verify(token, jwtConfig.secret) as any;

    // Fetch user from database to get permissions
    const user = await User.findByPk(decoded.id, {
      include: [
        {
          model: Role,
          as: 'role',
          include: [
            {
              model: Permission,
              as: 'permissions',
              attributes: ['code'],
            },
          ],
        },
      ],
    });

    if (!user) {
      unauthorizedResponse(res, 'User not found');
      return;
    }

    if (user.status === 'locked') {
      unauthorizedResponse(res, 'Account is locked');
      return;
    }

    // Mount user info to request
    req.user = {
      id: user.id,
      username: user.username,
      role: decoded.role,
      roleId: decoded.roleId,
      permissions: (user as any).role?.permissions?.map((p: any) => p.code) || [],
    };

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      unauthorizedResponse(res, 'Token has expired');
    } else if (error instanceof jwt.JsonWebTokenError) {
      unauthorizedResponse(res, 'Invalid token');
    } else {
      unauthorizedResponse(res, 'Authentication failed');
    }
  }
}

export function optionalAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    next();
    return;
  }

  authenticateToken(req, res, next);
}
