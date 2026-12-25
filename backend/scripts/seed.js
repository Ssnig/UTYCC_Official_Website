import crypto from 'node:crypto';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const rawNodeEnv = (process.env.NODE_ENV || '').trim();
const isProd = rawNodeEnv !== 'development' && rawNodeEnv !== 'test';
if (!process.env.DATABASE_URL) {
  console.error('[seed] DATABASE_URL is required');
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

const DEFAULT_SETTINGS = {
  site_settings: [
    ['announcement_text', ''],
    ['announcement_status', 'disabled'],
    ['enrollment_status', 'open'],
  ],
  stats_settings: [
    ['students_stat', '3000'],
    ['acceptance_rate_stat', '21'],
  ],
};

try {
  for (const [table, rows] of Object.entries(DEFAULT_SETTINGS)) {
    for (const [k, v] of rows) {
      await pool.query(
        `INSERT INTO ${table} (setting_key, setting_value) VALUES ($1,$2)
         ON CONFLICT (setting_key) DO NOTHING`, [k, v]);
    }
  }

  // Initial super-admin setup: never seed a fixed password in production
  const existing = await pool.query('SELECT COUNT(*)::int AS c FROM admins');
  if (existing.rows[0].c === 0) {
    const adminUser = (process.env.INITIAL_ADMIN_USER || 'admin').trim();
    let adminPass = (process.env.INITIAL_ADMIN_PASSWORD || '').trim();
    let generated = false;

    if (!adminPass) {
      if (isProd) {
        throw new Error(
          '[seed] Refusing to create a default admin without INITIAL_ADMIN_PASSWORD in production. '
          + 'Set INITIAL_ADMIN_PASSWORD (>= 12 chars) and re-run db:seed.'
        );
      }
      adminPass = crypto.randomBytes(12).toString('base64url');
      generated = true;
    }

    const minLen = isProd ? 12 : 8;
    if (adminPass.length < minLen) {
      throw new Error(`[seed] INITIAL_ADMIN_PASSWORD must be at least ${minLen} characters.`);
    }

    const hash = await bcrypt.hash(adminPass, 12);
    const { rows } = await pool.query(
      'INSERT INTO admins (admin_user, password) VALUES ($1,$2) RETURNING id',
      [adminUser, hash]);
    await pool.query('INSERT INTO super_admins (super_admin_id) VALUES ($1)', [rows[0].id]);
    if (generated) {
      console.log(`[seed] created dev super-admin: username=${adminUser} password=${adminPass}`);
      console.log('[seed] Change this password after signing in via Settings -> Change Password.');
    } else {
      console.log(`[seed] created initial super-admin: username=${adminUser}`);
    }
  }

  // Sample pre-approved students — non-production only (unless explicitly opted in)
  if (!isProd || process.env.SEED_SAMPLE_DATA === 'true') {
    await pool.query(`INSERT INTO pre_approved_students (sequence_no, seat_no, student_name_mm, nrc, dob) VALUES
      ('1','ဆပလ ၃၇၉၉','မောင်အောင်ကြည်စိုး','၁/ရကန(နိုင်)၀၇၄၄၇၇','2005-01-15'),
      ('2','မမ-၁၀၁၄','မသွန်းသီရိခင်','၁၂/ကတတ(နိုင်)၀၃၃၈၆၃','2005-03-22'),
      ('3','ဒနက-၁၈','မအိထက်နိုင်','၁၁/အမန(နိုင်) ၀၉၈၇၆၅','2004-11-30')
      ON CONFLICT DO NOTHING`);
  }

  console.log('[seed] done');
} finally {
  await pool.end();
}
