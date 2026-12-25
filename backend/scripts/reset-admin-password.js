import crypto from 'node:crypto';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const rawNodeEnv = (process.env.NODE_ENV || '').trim();
const isProd = rawNodeEnv !== 'development' && rawNodeEnv !== 'test';
if (!process.env.DATABASE_URL) {
  console.error('[reset-admin-password] DATABASE_URL is required');
  process.exit(1);
}

const username = (process.argv[2] || process.env.ADMIN_USER || 'admin').trim();
let newPassword = (process.env.NEW_ADMIN_PASSWORD || '').trim();
let generated = false;

if (!newPassword) {
  newPassword = crypto.randomBytes(15).toString('base64url');
  generated = true;
}

const minLen = isProd ? 12 : 8;
if (newPassword.length < minLen) {
  console.error(`[reset-admin-password] Password must be at least ${minLen} characters.`);
  process.exit(1);
}
if (newPassword === 'admin123') {
  console.error('[reset-admin-password] Refusing to set legacy default password.');
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
try {
  const hash = await bcrypt.hash(newPassword, 12);
  const { rows } = await pool.query(
    'UPDATE admins SET password = $2, token_version = token_version + 1 WHERE admin_user = $1 RETURNING id, admin_user, token_version',
    [username, hash]
  );
  if (!rows.length) {
    console.error(`[reset-admin-password] Admin user "${username}" not found.`);
    process.exit(1);
  }
  console.log(`[reset-admin-password] Password rotated for "${rows[0].admin_user}" and all previous sessions revoked.`);
  if (generated) {
    console.log(`[reset-admin-password] Generated password: ${newPassword}`);
  }
} finally {
  await pool.end();
}
