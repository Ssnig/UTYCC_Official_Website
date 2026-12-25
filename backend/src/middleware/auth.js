import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { query } from '../db.js';

const COOKIE_NAME = 'utycc_admin';

export function signAdminToken(admin) {
  return jwt.sign(
    { id: admin.id, user: admin.admin_user, super: admin.is_super_admin === true },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

export function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: config.isProd ? 'none' : 'lax',
    secure: config.isProd,
    maxAge: 8 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, { path: '/' });
}

function extractToken(req) {
  const cookie = req.cookies?.[COOKIE_NAME];
  if (cookie) return cookie;
  const auth = req.headers.authorization;
  if (auth?.startsWith('Bearer ')) return auth.slice(7);
  return null;
}

export async function resolveAdminFromRequest(req) {
  const token = extractToken(req);
  if (!token) return null;
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    const { rows } = await query('SELECT id, admin_user FROM admins WHERE id = $1', [payload.id]);
    if (!rows.length) return null;
    return { id: rows[0].id, user: rows[0].admin_user, isSuperAdmin: !!payload.super };
  } catch {
    return null;
  }
}

export async function requireAdmin(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) return res.status(401).json({ error: 'Authentication required' });
    const payload = jwt.verify(token, config.jwtSecret);
    const { rows } = await query('SELECT id, admin_user FROM admins WHERE id = $1', [payload.id]);
    if (!rows.length) return res.status(401).json({ error: 'Account no longer exists' });
    req.admin = { id: rows[0].id, user: rows[0].admin_user, isSuperAdmin: !!payload.super };
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
}

export function requireSuperAdmin(req, res, next) {
  if (!req.admin?.isSuperAdmin) {
    return res.status(403).json({ error: 'Super admin access required' });
  }
  next();
}
