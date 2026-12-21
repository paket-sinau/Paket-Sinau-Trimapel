import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { db, writeActivityLog } from './db';
import type { AuthUser, UserRole } from '../types/domain';

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

interface TokenPayload {
  userId: string;
  role: UserRole;
  exp: number;
}

export function signSessionToken(userId: string, role: UserRole): string {
  const payload: TokenPayload = {
    userId,
    role,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed.userId || !parsed.role || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function signFileAccess(fileId: string, ttlSeconds = 3600): { exp: number; sig: string } {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(`file:${fileId}:${exp}`).digest('base64url');
  return { exp, sig };
}

export function verifyFileAccess(fileId: string, expStr: string, sig: string): boolean {
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Math.floor(Date.now() / 1000) > exp) return false;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(`file:${fileId}:${exp}`).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function loadAuthUserById(userId: string): AuthUser | null {
  const profile = db
    .prepare(
      `SELECT p.id, p.username, p.email, p.full_name, p.avatar_url, p.is_active, p.deleted_at,
              ur.role,
              sm.school_id,
              s.name AS school_name,
              s.is_active AS school_active,
              sp.class_id,
              c.name AS class_name,
              sp.nisn
       FROM profiles p
       JOIN user_roles ur ON ur.user_id = p.id
       LEFT JOIN school_memberships sm ON sm.user_id = p.id AND sm.is_active = 1
       LEFT JOIN schools s ON s.id = sm.school_id AND s.deleted_at IS NULL
       LEFT JOIN student_profiles sp ON sp.user_id = p.id
       LEFT JOIN classes c ON c.id = sp.class_id
       WHERE p.id = ? AND p.deleted_at IS NULL
       LIMIT 1`
    )
    .get(userId) as
    | {
        id: string;
        username: string;
        email: string | null;
        full_name: string;
        avatar_url: string | null;
        is_active: number;
        role: UserRole;
        school_id: string | null;
        school_name: string | null;
        school_active: number | null;
        class_id: string | null;
        class_name: string | null;
        nisn: string | null;
      }
    | undefined;

  if (!profile || profile.is_active !== 1) return null;
  if (profile.role !== 'admin_master' && (!profile.school_id || profile.school_active !== 1)) {
    return null;
  }

  return {
    id: profile.id,
    username: profile.username,
    email: profile.email,
    fullName: profile.full_name,
    avatarUrl: profile.avatar_url,
    role: profile.role,
    schoolId: profile.school_id,
    schoolName: profile.school_name,
    classId: profile.class_id,
    className: profile.class_name,
    nisn: profile.nisn,
    isActive: profile.is_active === 1,
  };
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Sesi login diperlukan. Silakan masuk terlebih dahulu.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Sesi login tidak valid atau telah berakhir.' });
    return;
  }
  const user = loadAuthUserById(payload.userId);
  if (!user) {
    res.status(401).json({ error: 'Akun atau sekolah Anda tidak aktif.' });
    return;
  }
  req.user = user;
  next();
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Tidak terautentikasi.' });
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      writeActivityLog({
        userId: req.user.id,
        schoolId: req.user.schoolId,
        action: 'forbidden_role_access',
        entityType: 'security',
        details: { path: req.path, required: allowedRoles, actual: req.user.role },
      });
      res.status(403).json({ error: 'Anda tidak memiliki hak akses untuk fitur ini.' });
      return;
    }
    next();
  };
}

/**
 * Resolves the authorized schoolId for tenant-isolated queries.
 * Rejects any attempt by a Guru or Peserta Didik to pass a foreign schoolId.
 */
export function assertTenantSchoolScope(
  req: AuthenticatedRequest,
  res: Response,
  requestedSchoolId?: string | null
): string | null | undefined {
  const user = req.user;
  if (!user) {
    res.status(401).json({ error: 'Tidak terautentikasi.' });
    return undefined;
  }
  if (user.role === 'admin_master') {
    return requestedSchoolId && requestedSchoolId.trim() ? requestedSchoolId.trim() : null;
  }
  if (!user.schoolId) {
    res.status(403).json({ error: 'Akun belum terhubung ke sekolah mana pun.' });
    return undefined;
  }
  if (requestedSchoolId && requestedSchoolId.trim() && requestedSchoolId.trim() !== user.schoolId) {
    writeActivityLog({
      userId: user.id,
      schoolId: user.schoolId,
      action: 'blocked_cross_school_access',
      entityType: 'security',
      entityId: requestedSchoolId,
      details: { path: req.path, actorSchoolId: user.schoolId, attemptedSchoolId: requestedSchoolId },
    });
    res.status(403).json({ error: 'Akses lintas sekolah ditolak demi keamanan data.' });
    return undefined;
  }
  return user.schoolId;
}

// Simple in-memory rate limiter for auth endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function authRateLimiter(req: Request, res: Response, next: NextFunction): void {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    next();
    return;
  }
  bucket.count += 1;
  if (bucket.count > 40) {
    res.status(429).json({ error: 'Terlalu banyak percobaan login. Silakan tunggu beberapa menit.' });
    return;
  }
  next();
}
