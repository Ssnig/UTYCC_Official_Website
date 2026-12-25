import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { query } from '../db.js';
import { isUuid } from '../utils/validate.js';

export const ADMIN_COOKIE_NAME = 'utycc_admin';
export const DRAFT_COOKIE_NAME = 'utycc_draft';

const EIGHT_HOURS_MS = 8 * 60 * 60 * 1000;
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function authCookieOptions() {
  return {
    httpOnly: true,
    sameSite: config.isProd ? 'none' : 'lax',
    secure: config.isProd,
    path: '/',
  };
}

export function signAdminToken(admin) {
  return jwt.sign(
    { id: admin.id, user: admin.admin_user, super: admin.is_super_admin === true },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

export function setAuthCookie(res, token) {
  res.cookie(ADMIN_COOKIE_NAME, token, {
    ...authCookieOptions(),
    maxAge: EIGHT_HOURS_MS,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(ADMIN_COOKIE_NAME, authCookieOptions());
}

export function setDraftCookie(res, draftId) {
  res.cookie(DRAFT_COOKIE_NAME, draftId, {
    ...authCookieOptions(),
    maxAge: SEVEN_DAYS_MS,
  });
}

export function getDraftCookie(req) {
  const val = req.cookies?.[DRAFT_COOKIE_NAME];
  return isUuid(val) ? val : null;
}

function extractToken(req) {
  const cookie = req.cookies?.[ADMIN_COOKIE_NAME];
  if (cookie) return cookie;
  const auth = req.headers.authorization;
  if (auth?.startsWith('Bearer ')) return auth.slice(7);
  return null;
}

// Verify admin JWT and re-check both account existence AND super_admins status in DB
export async function verifyAdminFromRequest(req) {
  try {
    const token = extractToken(req);
    if (!token) return null;
    const payload = jwt.verify(token, config.jwtSecret);
    if (!payload?.id) return null;
    const { rows } = await query(
      `SELECT a.id, a.admin_user,
              EXISTS(SELECT 1 FROM super_admins sa WHERE sa.super_admin_id = a.id) AS is_super_admin
       FROM admins a WHERE a.id = $1`,
      [payload.id]
    );
    if (!rows.length) return null;
    return { id: rows[0].id, user: rows[0].admin_user, isSuperAdmin: !!rows[0].is_super_admin };
  } catch {
    return null;
  }
}

export async function requireAdmin(req, res, next) {
  const admin = await verifyAdminFromRequest(req);
  if (!admin) return res.status(401).json({ success: false, error: 'Authentication required' });
  req.admin = admin;
  next();
}

export function requireSuperAdmin(req, res, next) {
  if (!req.admin?.isSuperAdmin) {
    return res.status(403).json({ success: false, error: 'Super admin access required' });
  }
  next();
}

// Cross-origin CSRF mitigation: require Origin (or Referer origin) to match corsOrigins on mutations
export function requireTrustedOrigin(req, res, next) {
  const method = req.method.toUpperCase();
  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) return next();

  const originHeader = req.headers.origin;
  let requestOrigin = originHeader || null;

  if (!requestOrigin && req.headers.referer) {
    try {
      requestOrigin = new URL(req.headers.referer).origin;
    } catch {
      requestOrigin = null;
    }
  }

  if (requestOrigin) {
    if (!config.corsOrigins.includes(requestOrigin)) {
      return res.status(403).json({ success: false, error: 'Untrusted origin' });
    }
    return next();
  }

  // In production, block browser-like mutations without Origin/Referer
  if (config.isProd) {
    return res.status(403).json({ success: false, error: 'Origin header required' });
  }
  next();
}
