import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { query } from '../db.js';

const COOKIE_NAME = 'utycc_admin';

export function signAdminToken(admin) {
  return jwt.sign(
    {
      id: admin.id,
      user: admin.admin_user,
      tv: Number(admin.token_version ?? 1),
    },
    config.jwtSecret,
    { algorithm: 'HS256', expiresIn: config.jwtExpiresIn }
  );
}

function baseAuthCookieOptions() {
  return {
    httpOnly: true,
    sameSite: config.cookieSameSite,
    secure: config.isProd || config.cookieSameSite === 'none',
    path: '/',
  };
}

export function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    ...baseAuthCookieOptions(),
    maxAge: config.jwtMaxAgeMs,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, baseAuthCookieOptions());
}

function extractToken(req) {
  const cookie = req.cookies?.[COOKIE_NAME];
  if (cookie) return cookie;
  const auth = req.headers.authorization;
  if (auth?.startsWith('Bearer ')) return auth.slice(7);
  return null;
}

export async function bumpAdminTokenVersion(adminId) {
  const { rows } = await query(
    'UPDATE admins SET token_version = token_version + 1 WHERE id = $1 RETURNING token_version',
    [adminId]
  );
  return rows[0]?.token_version ?? null;
}

export async function resolveAdminFromRequest(req) {
  const token = extractToken(req);
  if (!token) return null;
  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    if (!Number.isInteger(payload?.id) || !Number.isInteger(payload?.tv)) return null;
    const { rows } = await query(
      `SELECT a.id, a.admin_user, a.token_version,
              EXISTS(SELECT 1 FROM super_admins sa WHERE sa.super_admin_id = a.id) AS is_super_admin
       FROM admins a
       WHERE a.id = $1`,
      [payload.id]
    );
    if (!rows.length) return null;
    const row = rows[0];
    if (row.token_version !== payload.tv) return null;
    return {
      id: row.id,
      user: row.admin_user,
      isSuperAdmin: row.is_super_admin === true,
      tokenVersion: row.token_version,
    };
  } catch {
    return null;
  }
}

export async function requireAdmin(req, res, next) {
  const admin = await resolveAdminFromRequest(req);
  if (!admin) return res.status(401).json({ error: 'Authentication required or session expired' });
  req.admin = admin;
  next();
}

export function requireSuperAdmin(req, res, next) {
  if (!req.admin?.isSuperAdmin) {
    return res.status(403).json({ error: 'Super admin access required' });
  }
  next();
}

export { requireSameOriginJson as requireTrustedOrigin } from './csrf.js';
