import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

export interface AdminRecord {
  email: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

export interface AuthenticatedRequest extends Request {
  adminEmail?: string;
}

export function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyEnvAdmin(email: string, password: string): boolean {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (!envPass) return false;
  const envEmail = (process.env.ADMIN_EMAIL?.trim() || 'admin@dorea.dz').toLowerCase();
  const normalizedEmail = email.trim().toLowerCase();

  const emailBuf = Buffer.from(normalizedEmail);
  const envEmailBuf = Buffer.from(envEmail);
  const emailOk =
    emailBuf.length === envEmailBuf.length && crypto.timingSafeEqual(emailBuf, envEmailBuf);

  const passHash = crypto.createHash('sha256').update(password).digest();
  const envPassHash = crypto.createHash('sha256').update(envPass).digest();
  const passOk = crypto.timingSafeEqual(passHash, envPassHash);

  return emailOk && passOk;
}

export function signAdminToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: email.toLowerCase(),
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    }),
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: unknown;
      exp?: unknown;
    };
    if (typeof parsed.sub !== 'string' || typeof parsed.exp !== 'number') return null;
    if (Date.now() > parsed.exp) return null;
    return parsed.sub;
  } catch {
    return null;
  }
}

export function requireAdminAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const email = verifyAdminToken(token);
  if (!email) {
    res.status(401).json({ error: 'Invalid or expired session token.' });
    return;
  }
  req.adminEmail = email;
  next();
}
