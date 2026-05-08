import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/errors.js';

interface JwtPayload {
  sub: string;
  email: string;
  role: 'USER' | 'COACH' | 'ADMIN';
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) return next(new AppError(401, 'Missing authorization token'));

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    const user = await prisma.user.findUnique({ where: { id: decoded.sub }, select: { id: true, email: true, role: true } });
    if (!user) return next(new AppError(401, 'Invalid token user'));
    req.user = { id: user.id, email: user.email, role: user.role };
    return next();
  } catch {
    return next(new AppError(401, 'Invalid or expired token'));
  }
}

export function requireRole(roles: Array<'USER' | 'COACH' | 'ADMIN'>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(new AppError(401, 'Unauthorized'));
    if (!roles.includes(req.user.role)) return next(new AppError(403, 'Insufficient permissions'));
    return next();
  };
}
