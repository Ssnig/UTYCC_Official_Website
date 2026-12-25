import pg from 'pg';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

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

  // Default admin — CHANGE THE PASSWORD after first login
  const existing = await pool.query('SELECT COUNT(*)::int AS c FROM admins');
  if (existing.rows[0].c === 0) {
    const hash = await bcrypt.hash('admin123', 10);
    const { rows } = await pool.query(
      'INSERT INTO admins (admin_user, password) VALUES ($1,$2) RETURNING id',
      ['admin', hash]);
    await pool.query('INSERT INTO super_admins (super_admin_id) VALUES ($1)', [rows[0].id]);
    console.log('[seed] created default admin: username=admin password=admin123 (CHANGE IT)');
  }

  // Sample pre-approved students (mirrors db.txt sample data) — non-production only
  if (process.env.NODE_ENV !== 'production') {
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
