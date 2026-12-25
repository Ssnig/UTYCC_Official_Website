import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db.js';
import { ok, fail, asyncHandler, parsePositiveInt } from '../utils/helpers.js';
import { requireAdmin, requireSuperAdmin, bumpAdminTokenVersion } from '../middleware/auth.js';

const router = Router();
router.use(requireAdmin);

const EDITABLE_KEYS = ['announcement_text', 'announcement_status', 'enrollment_status'];

router.get('/', asyncHandler(async (_req, res) => {
  const { rows } = await query('SELECT setting_key, setting_value FROM site_settings');
  const s = Object.fromEntries(rows.map(r => [r.setting_key, r.setting_value ?? '']));
  ok(res, {
    announcement_text: s.announcement_text ?? '',
    announcement_status: s.announcement_status ?? 'disabled',
    enrollment_status: s.enrollment_status ?? 'open',
  });
}));

router.put('/', asyncHandler(async (req, res) => {
  for (const key of EDITABLE_KEYS) {
    if (req.body?.[key] === undefined) continue;
    await query(
      `INSERT INTO site_settings (setting_key, setting_value) VALUES ($1, $2)
       ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value`,
      [key, String(req.body[key])]
    );
  }
  ok(res, { message: 'Settings saved' });
}));

// ---------- admin account management (super admin only) ----------

router.get('/admins', requireSuperAdmin, asyncHandler(async (_req, res) => {
  const { rows } = await query(
    `SELECT a.id, a.admin_user, a.created_at, EXISTS(SELECT 1 FROM super_admins sa WHERE sa.super_admin_id = a.id) AS is_super_admin
     FROM admins a ORDER BY a.id`);
  ok(res, { admins: rows });
}));

router.post('/admins', requireSuperAdmin, asyncHandler(async (req, res) => {
  const { username, password, is_super_admin } = req.body || {};
  if (typeof username !== 'string' || typeof password !== 'string') {
    return fail(res, 'Username and password must be valid strings', 422);
  }
  const cleanUser = username.trim();
  if (!cleanUser || cleanUser.length > 50) {
    return fail(res, 'Username must be between 1 and 50 characters', 422);
  }
  if (password.length < 8 || password.length > 128) {
    return fail(res, 'Password must be between 8 and 128 characters', 422);
  }

  const hash = await bcrypt.hash(password, 12);
  try {
    const { rows } = await query('INSERT INTO admins (admin_user, password) VALUES ($1,$2) RETURNING id', [cleanUser, hash]);
    if (is_super_admin) {
      await query('INSERT INTO super_admins (super_admin_id) VALUES ($1)', [rows[0].id]);
    }
    ok(res, { admin: { id: rows[0].id, user: cleanUser, isSuperAdmin: !!is_super_admin } }, 201);
  } catch (err) {
    if (err.code === '23505') return fail(res, 'Username already exists', 409);
    throw err;
  }
}));

router.put('/admins/:id/role', requireSuperAdmin, asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) return fail(res, 'Invalid admin ID', 400);
  if (id === req.admin.id) return fail(res, 'You cannot change your own super-admin role', 400);

  const isSuper = Boolean(req.body?.is_super_admin);
  const { rows } = await query('SELECT id FROM admins WHERE id = $1', [id]);
  if (!rows.length) return fail(res, 'Admin not found', 404);

  if (isSuper) {
    await query('INSERT INTO super_admins (super_admin_id) VALUES ($1) ON CONFLICT DO NOTHING', [id]);
  } else {
    await query('DELETE FROM super_admins WHERE super_admin_id = $1', [id]);
  }
  await bumpAdminTokenVersion(id);
  ok(res, { message: 'Admin privileges updated; existing sessions revoked' });
}));

router.delete('/admins/:id', requireSuperAdmin, asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) return fail(res, 'Invalid admin ID', 400);
  if (id === req.admin.id) return fail(res, 'You cannot delete your own account', 400);

  const { rows } = await query('SELECT COUNT(*)::int AS c FROM admins');
  if (rows[0].c <= 1) return fail(res, 'Cannot delete the last admin account', 400);

  await query('DELETE FROM admins WHERE id=$1', [id]); // cascades to super_admins
  ok(res, { message: 'Admin deleted' });
}));

export default router;
