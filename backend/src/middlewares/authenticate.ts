import type { Request, RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import type { UserRole } from '../config/constants.js';
import { env } from '../config/env.js';
import type { AuthUser } from '../types/express.d.js';
import { UnauthorizedError } from '../utils/AppError.js';

export function requireUser(req: Request): AuthUser {
  if (!req.user) throw new UnauthorizedError('Please sign in to continue.');
  return req.user;
}

interface AccessPayload {
  sub?: string;
  role?: UserRole;
}

function parseBearer(header: string | undefined): AccessPayload | null {
  if (!header?.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  if (!token) return null;
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET, {
    algorithms: ['HS256'],
  }) as AccessPayload;
  if (!decoded.sub || !decoded.role) return null;
  return decoded;
}

export const authenticate: RequestHandler = (req, _res, next) => {
  try {
    const payload = parseBearer(req.header('authorization'));
    if (!payload || !payload.sub || !payload.role) {
      return next(new UnauthorizedError('Please sign in to continue.'));
    }
    req.user = { id: payload.sub, role: payload.role };
    return next();
  } catch {
    return next(new UnauthorizedError('Session expired or invalid. Please sign in again.'));
  }
};

export const optionalAuthenticate: RequestHandler = (req, _res, next) => {
  try {
    const payload = parseBearer(req.header('authorization'));
    if (payload?.sub && payload.role) {
      req.user = { id: payload.sub, role: payload.role };
    }
  } catch {
    // Ignore invalid optional tokens on public endpoints
  }
  return next();
};
