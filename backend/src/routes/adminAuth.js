import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { query } from '../db.js';
import { ok, fail, asyncHandler } from '../utils/helpers.js';
import { validateBody, changePasswordSchema } from '../utils/validate.js';
import {
  signAdminToken, setAuthCookie, clearAuthCookie,
  requireAdmin, requireTrustedOrigin,
} from '../middleware/auth.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many login attempts. Please try again later.' },
});

const passwordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many password change attempts. Please try again later.' },
});

router.post('/login', loginLimiter, asyncHandler(async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password || String(password).length > 72) {
    return fail(res, 'Username and password are required', 422);
  }

  const { rows } = await query('SELECT id, admin_user, password FROM admins WHERE admin_user = $1', [String(username).trim()]);
  const admin = rows[0];
  if (!admin || !(await bcrypt.compare(String(password), admin.password))) {
    return fail(res, 'Invalid username or password', 401);
  }

  const { rows: superRows } = await query('SELECT 1 FROM super_admins WHERE super_admin_id = $1', [admin.id]);
  const isSuper = superRows.length > 0;

  const token = signAdminToken({ id: admin.id, admin_user: admin.admin_user, is_super_admin: isSuper });
  setAuthCookie(res, token);
  ok(res, { admin: { id: admin.id, user: admin.admin_user, isSuperAdmin: isSuper } });
}));

router.post('/logout', requireTrustedOrigin, (_req, res) => {
  clearAuthCookie(res);
  ok(res, { message: 'Logged out' });
});

router.get('/me', requireAdmin, (req, res) => {
  ok(res, { admin: req.admin });
});

router.post(
  '/change-password',
  requireTrustedOrigin,
  requireAdmin,
  passwordLimiter,
  validateBody(changePasswordSchema),
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const { rows } = await query('SELECT password FROM admins WHERE id = $1', [req.admin.id]);
    if (!rows.length) return fail(res, 'Account no longer exists', 404);

    const matches = await bcrypt.compare(currentPassword, rows[0].password);
    if (!matches) return fail(res, 'Current password is incorrect', 401);

    const hash = await bcrypt.hash(newPassword, 10);
    await query('UPDATE admins SET password = $2 WHERE id = $1', [req.admin.id, hash]);
    ok(res, { message: 'Password updated successfully' });
  })
);

export default router;
