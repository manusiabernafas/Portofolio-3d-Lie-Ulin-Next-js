import type { NextFunction, Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import { upsertUserAndCheckAdmin } from '../db/queries.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  isAdmin?: boolean;
}

export const getConfiguredAdminEmail = (): string => {
  return (process.env['CMS_ADMIN_EMAIL'] || 'liequenzoekamailani@gmail.com').trim().toLowerCase();
};

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing authentication token.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty authentication token.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;

    const email = (decoded.email ?? '').trim().toLowerCase();
    const isConfiguredAdmin =
      decoded.email_verified === true && email !== '' && email === getConfiguredAdminEmail();

    const dbUser = await upsertUserAndCheckAdmin(
      decoded.uid,
      email || 'unknown',
      isConfiguredAdmin,
    );

    req.isAdmin = isConfiguredAdmin || dbUser.role === 'admin';
    next();
  } catch (error) {
    console.error('Authentication verification failed:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired session token.' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  await requireAuth(req, res, () => {
    if (!req.isAdmin) {
      res.status(403).json({
        error: 'Forbidden: Only the authorized CMS administrator can perform this action.',
      });
      return;
    }
    next();
  });
};
