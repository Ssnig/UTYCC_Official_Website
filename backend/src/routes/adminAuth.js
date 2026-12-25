import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { query } from '../db.js';
import { ok, fail, asyncHandler } from '../utils/helpers.js';
import { config } from '../config.js';
import { isLegacyDefaultPassword } from '../utils/adminGuard.js';
import {
  signAdminToken, setAuthCookie, clearAuthCookie,
  requireAdmin, resolveAdminFromRequest, bumpAdminTokenVersion,
} from '../middleware/auth.js';
import { issueCsrfCookie, ensureCsrfCookie, requireSameOriginJson, requireCsrfProtection } from '../middleware/csrf.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { success: false, error: 'Too many login attempts. Please try again later.' },
});

const loginAccountLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => {
    const user = typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase().slice(0, 50) : '';
    return user ? `acct:${user}` : `ip:${req.ip}`;
  },
  message: { success: false, error: 'Too many failed login attempts for this account. Please try again later.' },
});

router.post('/login', requireSameOriginJson, loginLimiter, loginAccountLimiter, asyncHandler(async (req, res) => {
  const { username, password } = req.body || {};
  if (typeof username !== 'string' || typeof password !== 'string') {
    return fail(res, 'Username and password must be valid strings', 422);
  }
  const cleanUser = username.trim();
  if (!cleanUser || !password || cleanUser.length > 50 || password.length > 128) {
    return fail(res, 'Invalid username or password format', 422);
  }

  const { rows } = await query('SELECT id, admin_user, password, token_version FROM admins WHERE admin_user = $1', [cleanUser]);
  const admin = rows[0];
  if (!admin || !(await bcrypt.compare(password, admin.password))) {
    return fail(res, 'Invalid username or password', 401);
  }
  const usingDefaultPassword = isLegacyDefaultPassword(password);
  if (usingDefaultPassword && config.isProd) {
    return fail(
      res,
      'Legacy default password is disabled in production. Rotate it with `npm run admin:reset-password`.',
      403
    );
  }

  const { rows: superRows } = await query('SELECT 1 FROM super_admins WHERE super_admin_id = $1', [admin.id]);
  const isSuper = superRows.length > 0;

  const token = signAdminToken({
    id: admin.id,
    admin_user: admin.admin_user,
    token_version: admin.token_version,
  });
  setAuthCookie(res, token);
  const csrfToken = issueCsrfCookie(res);
  ok(res, {
    admin: { id: admin.id, user: admin.admin_user, isSuperAdmin: isSuper },
    csrfToken,
    ...(usingDefaultPassword ? { mustChangePassword: true } : {}),
  });
}));

router.post('/logout', requireCsrfProtection, asyncHandler(async (req, res) => {
  const admin = await resolveAdminFromRequest(req);
  if (admin) {
    await bumpAdminTokenVersion(admin.id);
  }
  clearAuthCookie(res);
  ok(res, { message: 'Logged out' });
}));

router.get('/me', requireAdmin, (req, res) => {
  ensureCsrfCookie(req, res);
  ok(res, { admin: req.admin });
});

const passwordChangeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many password change attempts. Please try again later.' },
});

router.post('/change-password', requireCsrfProtection, requireAdmin, passwordChangeLimiter, asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || !currentPassword || !newPassword) {
    return fail(res, 'Current password and new password are required', 422);
  }
  if (newPassword.length < 8 || newPassword.length > 128) {
    return fail(res, 'New password must be between 8 and 128 characters', 422);
  }
  if (newPassword === currentPassword) {
    return fail(res, 'New password must be different from your current password', 422);
  }

  const { rows } = await query('SELECT id, admin_user, password FROM admins WHERE id = $1', [req.admin.id]);
  const admin = rows[0];
  if (!admin) return fail(res, 'Account not found', 404);

  const matches = await bcrypt.compare(currentPassword, admin.password);
  if (!matches) return fail(res, 'Current password is incorrect', 401);

  const hash = await bcrypt.hash(newPassword, 12);
  const { rows: updated } = await query(
    'UPDATE admins SET password = $2, token_version = token_version + 1 WHERE id = $1 RETURNING token_version',
    [admin.id, hash]
  );

  // Re-issue a fresh session cookie with the incremented token_version so other sessions are revoked
  const freshToken = signAdminToken({
    id: admin.id,
    admin_user: admin.admin_user,
    token_version: updated[0].token_version,
  });
  setAuthCookie(res, freshToken);
  ok(res, { message: 'Password updated successfully' });
}));

export default router;
