// One-shot migration: legacy MySQL `registration_db` → PostgreSQL `utycc`.
// Usage: MYSQL_URL=mysql://user:pass@host:3306/registration_db node scripts/migrate-from-mysql.js
import mysql from 'mysql2/promise';
import pg from 'pg';
import 'dotenv/config';

const MYSQL_URL = process.env.MYSQL_URL || 'mysql://root:root@127.0.0.1:3306/registration_db';
const pgPool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

// Rewrite legacy file paths to the new /uploads/<sub>/<file> scheme.
// Referenced files must be copied into backend/uploads/<sub>/ separately
// (legacy upload dirs are not part of this repo).
function rewritePath(p) {
  if (!p || typeof p !== 'string') return p;
  const base = p.split('/').pop();
  if (/payment_receipt/i.test(p)) return `/uploads/receipts/${base}`;
  if (/uploadResults/i.test(p)) return `/uploads/results/${base}`;
  if (/uploads_activity/i.test(p)) return `/uploads/activities/${base}`;
  if (/documents/i.test(p)) return `/uploads/documents/${base}`;
  if (/uploads\//i.test(p) || /Rform\/uploads/i.test(p)) return `/uploads/photos/${base}`;
  return p;
}

const PATH_FIELDS = ['photo_url','payment_receipt_path',
  'doc_recommendation','doc_medical','doc_certificate','doc_grades','doc_household',
  'doc_student_nrc_front','doc_student_nrc_back','doc_father_nrc_front','doc_father_nrc_back',
  'doc_mother_nrc_front','doc_mother_nrc_back'];

// conflictTarget: column list for ON CONFLICT (col) — undefined = DO NOTHING
async function migrateTable(mysqlConn, name, sql, { mapRow = r => r, conflictTarget = null, updateCols = null } = {}) {
  const [rows] = await mysqlConn.query(sql);
  let processed = 0;
  for (const raw of rows) {
    const row = mapRow(raw);
    const cols = Object.keys(row);
    const vals = cols.map(c => row[c]);
    const placeholders = cols.map((_, i) => `$${i + 1}`);
    let tail = 'ON CONFLICT DO NOTHING';
    if (conflictTarget && updateCols?.length) {
      tail = `ON CONFLICT (${conflictTarget}) DO UPDATE SET ${updateCols.map(c => `"${c}" = EXCLUDED."${c}"`).join(', ')}`;
    }
    await pgPool.query(
      `INSERT INTO ${name} (${cols.map(c => `"${c}"`).join(',')}) VALUES (${placeholders.join(',')}) ${tail}`,
      vals
    );
    processed++;
  }
  console.log(`[migrate] ${name}: ${processed} rows processed`);
  return processed;
}

const my = await mysql.createConnection(MYSQL_URL);
try {
  await migrateTable(my, 'students', 'SELECT * FROM students', {
    mapRow: (r) => {
      const row = { ...r };
      for (const f of PATH_FIELDS) row[f] = rewritePath(row[f]);
      try { row.preferences = JSON.stringify(typeof row.preferences === 'string' ? JSON.parse(row.preferences) : (row.preferences ?? [])); }
      catch { row.preferences = '[]'; }
      row.dormitory_preference = row.dormitory_preference ? 1 : 0;
      return row;
    },
  });

  await migrateTable(my, 'fathers', 'SELECT * FROM fathers');
  await migrateTable(my, 'mothers', 'SELECT * FROM mothers');
  // `preferences` table did not exist in MySQL — students.preferences JSON covers it

  // DO NOTHING: seed rows 1-3 already exist with cleaner text (MySQL copy is mojibake);
  // row 4+ inserts fresh. Other unique collisions are skipped safely.
  await migrateTable(my, 'pre_approved_students', 'SELECT * FROM pre_approved_students', {
    mapRow: r => ({
      id: r.id, sequence_no: r.sequence_no, seat_no: r.seat_no,
      student_name_mm: r.student_name_mm, nrc: r.nrc, dob: r.dob, is_applying: false,
    }),
  });

  await migrateTable(my, 'feedback', 'SELECT * FROM feedback', {
    mapRow: r => ({
      feedback_id: r.feedback_id, student_name: r.student_name,
      student_email: r.student_email, message: r.message, submitted_at: r.submitted_at,
    }),
  });

  await migrateTable(my, 'exam_results', 'SELECT * FROM exam_results', {
    mapRow: r => ({
      id: r.id, year: r.year, semester: r.semester,
      major: String(r.major || '').toUpperCase(),
      image_path: rewritePath(r.image_path), uploaded_at: r.uploaded_at,
    }),
  });

  await migrateTable(my, 'site_settings', 'SELECT * FROM site_settings', {
    conflictTarget: 'setting_key', updateCols: ['setting_value'],
  });
  await migrateTable(my, 'stats_settings', 'SELECT * FROM stats_settings', {
    conflictTarget: 'setting_key', updateCols: ['setting_value'],
  });

  // admins: preserve IDs & bcrypt hashes (bcryptjs verifies $2a$/$2y$); super_admins reference them
  await migrateTable(my, 'admins', 'SELECT id, admin_user, password FROM admins');
  await migrateTable(my, 'super_admins', 'SELECT super_admin_id FROM super_admins');

  console.log('[migrate] MySQL → PostgreSQL complete');
  console.log('[migrate] NOTE: referenced upload files are NOT copied — copy legacy upload dirs into backend/uploads/{photos,documents,receipts,results,activities}/ if available.');
} finally {
  await my.end();
  await pgPool.end();
}
