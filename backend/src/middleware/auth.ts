import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';
import type { JwtPayload, UserRole, ApiResponse } from '../types/index.js';
import { env } from '../config/index.js';

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export function authMiddleware(allowedRoles?: UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      const response: ApiResponse = { success: false, error: '未提供认证令牌' };
      return res.status(401).json(response);
    }

    const token = authHeader.slice(7);

    try {
      const payload = jwt.verify(token, env.jwt.secret) as JwtPayload;
      req.user = payload;

      if (allowedRoles && !allowedRoles.includes(payload.role)) {
        const response: ApiResponse = { success: false, error: '无权限访问' };
        return res.status(403).json(response);
      }

      next();
    } catch {
      const response: ApiResponse = { success: false, error: '令牌无效或已过期' };
      return res.status(401).json(response);
    }
  };
}

export function generateToken(userId: string, role: UserRole): string {
  return jwt.sign({ userId, role }, env.jwt.secret, { expiresIn: env.jwt.expiresIn });
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, env.jwt.secret) as JwtPayload;
  } catch {
    return null;
  }
}