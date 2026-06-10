import { Request, Response, NextFunction } from 'express';
import { forbiddenResponse } from '../utils/response.js';

export function requirePermission(requiredPermission: string) {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    if (!req.user) {
      forbiddenResponse(res, 'Authentication required');
      return;
    }

    const userPermissions = req.user.permissions || [];

    if (!userPermissions.includes(requiredPermission)) {
      forbiddenResponse(
        res,
        `Permission denied: ${requiredPermission} required`
      );
      return;
    }

    next();
  };
}

export function requireAnyPermission(requiredPermissions: string[]) {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    if (!req.user) {
      forbiddenResponse(res, 'Authentication required');
      return;
    }

    const userPermissions = req.user.permissions || [];
    const hasPermission = requiredPermissions.some((p) =>
      userPermissions.includes(p)
    );

    if (!hasPermission) {
      forbiddenResponse(
        res,
        `Permission denied: one of [${requiredPermissions.join(', ')}] required`
      );
      return;
    }

    next();
  };
}

export function requireRole(allowedRoles: string | string[]) {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    if (!req.user) {
      forbiddenResponse(res, 'Authentication required');
      return;
    }

    if (!roles.includes(req.user.role)) {
      forbiddenResponse(
        res,
        `Access denied: role [${req.user.role}] not authorized`
      );
      return;
    }

    next();
  };
}
