import crypto from 'node:crypto';
import { config } from '../config.js';

export const CSRF_COOKIE_NAME = 'utycc_csrf';
export const CSRF_HEADER_NAME = 'x-csrf-token';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const BLOCKED_CONTENT_TYPES = ['application/x-www-form-urlencoded', 'text/plain'];

function csrfCookieOptions() {
  return {
    httpOnly: false, // Must be readable by same-origin SPA for double-submit header
    sameSite: config.cookieSameSite,
    secure: config.isProd || config.cookieSameSite === 'none',
    path: '/',
  };
}

export function issueCsrfCookie(res) {
  const token = crypto.randomBytes(32).toString('hex');
  res.cookie(CSRF_COOKIE_NAME, token, csrfCookieOptions());
  return token;
}

export function ensureCsrfCookie(req, res) {
  const existing = req.cookies?.[CSRF_COOKIE_NAME];
  if (typeof existing === 'string' && /^[a-f0-9]{64}$/.test(existing)) {
    return existing;
  }
  return issueCsrfCookie(res);
}

function getAllowedOrigins(req) {
  const allowed = new Set(config.corsOrigins.map((o) => o.replace(/\/+$/, '').toLowerCase()));
  const host = req.get('host');
  if (host) {
    allowed.add(`${req.protocol}://${host}`.toLowerCase());
  }
  return allowed;
}

function checkOriginAndContentType(req, res) {
  const contentType = (req.get('content-type') || '').toLowerCase().split(';')[0].trim();
  if (contentType && BLOCKED_CONTENT_TYPES.includes(contentType)) {
    res.status(415).json({ success: false, error: 'Unsupported content type for this endpoint' });
    return false;
  }

  const origin = req.get('origin');
  const referer = req.get('referer');
  const allowed = getAllowedOrigins(req);

  if (origin) {
    if (!allowed.has(origin.replace(/\/+$/, '').toLowerCase())) {
      res.status(403).json({ success: false, error: 'Cross-origin request blocked' });
      return false;
    }
  } else if (referer) {
    try {
      const refOrigin = new URL(referer).origin.toLowerCase();
      if (!allowed.has(refOrigin)) {
        res.status(403).json({ success: false, error: 'Cross-origin referer blocked' });
        return false;
      }
    } catch {
      res.status(403).json({ success: false, error: 'Invalid referer header' });
      return false;
    }
  }
  return true;
}

/**
 * Origin + Content-Type guard for pre-auth endpoints (such as admin login).
 */
export function requireSameOriginJson(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();
  if (!checkOriginAndContentType(req, res)) return;
  return next();
}

/**
 * Full CSRF protection: Origin/Referer check, block form-encoded/text/plain bodies,
 * and double-submit cookie vs `X-CSRF-Token` header verification with timing-safe comparison.
 */
export function requireCsrfProtection(req, res, next) {
  if (SAFE_METHODS.has(req.method)) {
    ensureCsrfCookie(req, res);
    return next();
  }

  if (!checkOriginAndContentType(req, res)) return;

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.get(CSRF_HEADER_NAME);
  if (typeof cookieToken !== 'string' || typeof headerToken !== 'string' || !cookieToken || !headerToken) {
    return res.status(403).json({ success: false, error: 'Missing CSRF token' });
  }

  const a = Buffer.from(cookieToken);
  const b = Buffer.from(headerToken);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(403).json({ success: false, error: 'Invalid CSRF token' });
  }

  return next();
}
