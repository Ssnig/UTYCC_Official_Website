import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { query } from '../db.js';
import { ok, fail, asyncHandler } from '../utils/helpers.js';
import { signAdminToken, setAuthCookie, clearAuthCookie, requireAdmin } from '../middleware/auth.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many login attempts. Please try again later.' },
});

router.post('/login', loginLimiter, asyncHandler(async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return fail(res, 'Username and password are required', 422);

  const { rows } = await query('SELECT id, admin_user, password, token_version FROM admins WHERE admin_user = $1', [username]);
  const admin = rows[0];
  if (!admin || !(await bcrypt.compare(password, admin.password))) {
    return fail(res, 'Invalid username or password', 401);
  }

  const { rows: superRows } = await query('SELECT 1 FROM super_admins WHERE super_admin_id = $1', [admin.id]);
  const isSuper = superRows.length > 0;

  const token = signAdminToken({
    id: admin.id,
    admin_user: admin.admin_user,
    token_version: admin.token_version,
  });
  setAuthCookie(res, token);
  ok(res, { admin: { id: admin.id, user: admin.admin_user, isSuperAdmin: isSuper } });
}));

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  ok(res, { message: 'Logged out' });
});

router.get('/me', requireAdmin, (req, res) => {
  ok(res, { admin: req.admin });
});

export default router;
