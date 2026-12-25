import { Router } from 'express';
import { query, withTransaction } from '../db.js';
import { ok, fail, asyncHandler, DOCUMENT_FIELDS, parsePositiveInt, parseBoundedInt } from '../utils/helpers.js';
import { requireAdmin } from '../middleware/auth.js';
import { photoUpload, publicPath, deleteUpload, validatePhotoFiles, checkUploadQuota } from '../middleware/upload.js';
import { sendWelcomeEmail, sendRejectionEmail } from '../services/email.js';

const router = Router();
router.use(requireAdmin);

const STUDENT_SELECT = `
  SELECT s.*,
    f.father_name_mm, f.father_name_en, f.father_nrc, f.father_phone,
    m.mother_name_mm, m.mother_name_en, m.mother_nrc, m.mother_phone
  FROM students s
  LEFT JOIN fathers f ON f.student_id = s.student_id
  LEFT JOIN mothers m ON m.student_id = s.student_id`;

function studentDto(row) {
  if (!row) return null;
  const { father_name_mm, father_name_en, father_nrc, father_phone,
          mother_name_mm, mother_name_en, mother_nrc, mother_phone, ...student } = row;
  return {
    ...student,
    father: { name_mm: father_name_mm, name_en: father_name_en, nrc: father_nrc, phone: father_phone },
    mother: { name_mm: mother_name_mm, name_en: mother_name_en, nrc: mother_nrc, phone: mother_phone },
  };
}

// List students — filters: status, q (name/seat/nrc/email), major, year; pagination
router.get('/', asyncHandler(async (req, res) => {
  const { status, q, major, year, page = '1', limit = '20' } = req.query;
  const conditions = [];
  const params = [];

  if (status) { params.push(status); conditions.push(`s.status = $${params.length}`); }
  if (year) { params.push(year); conditions.push(`s.year = $${params.length}`); }
  if (major) { params.push(major.toUpperCase()); conditions.push(`s.selected_major = $${params.length}`); }
  if (q) {
    params.push(`%${q}%`);
    conditions.push(`(s.student_name_mm ILIKE $${params.length} OR s.student_name_en ILIKE $${params.length}
      OR s.seat_no ILIKE $${params.length} OR s.student_nrc ILIKE $${params.length}
      OR s.student_email ILIKE $${params.length})`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const lim = parseBoundedInt(limit, 20, 1, 200);
  const pgNum = parseBoundedInt(page, 1, 1, 100000);
  const off = (pgNum - 1) * lim;

  const [countRes, rowsRes] = await Promise.all([
    query(`SELECT COUNT(*)::int AS total FROM students s ${where}`, params),
    query(`${STUDENT_SELECT} ${where} ORDER BY s.student_id DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, lim, off]),
  ]);

  ok(res, {
    students: rowsRes.rows.map(studentDto),
    total: countRes.rows[0].total,
    page: pgNum,
    limit: lim,
  });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) return fail(res, 'Invalid student ID', 400);
  const [student, prefs] = await Promise.all([
    query(`${STUDENT_SELECT} WHERE s.student_id = $1`, [id]),
    query('SELECT preference_order, major_code FROM preferences WHERE student_id = $1 ORDER BY preference_order', [id]),
  ]);
  if (!student.rows.length) return fail(res, 'Student not found', 404);
  ok(res, { student: studentDto(student.rows[0]), preferences: prefs.rows });
}));

// Create student manually (was api.php?action=add)
router.post('/', checkUploadQuota, photoUpload.single('student_photo'), validatePhotoFiles, asyncHandler(async (req, res) => {
  const b = req.body || {};
  if (!b.student_name_mm || !b.seat_no || !b.student_nrc) {
    return fail(res, 'student_name_mm, seat_no and student_nrc are required', 422);
  }
  try {
    const photo = req.file ? publicPath(req.file, 'photos') : null;
    const { rows } = await query(
      `INSERT INTO students (year, academic_year, seat_no, entry_year, student_email, dormitory_preference,
        preferences, selected_major, student_name_mm, student_name_en, student_race, student_religion,
        student_nrc, student_dob, student_birthplace, state_region, township, student_phone,
        student_address, photo_url, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,'approved')
       RETURNING student_id`,
      [b.year, b.academic_year, b.seat_no, b.entry_year, b.student_email,
       b.dormitory_preference === '1' || b.dormitory === '1' ? 1 : 0,
       b.preferences ? JSON.stringify(b.preferences) : null, b.selected_major,
       b.student_name_mm, b.student_name_en, b.student_race, b.student_religion,
       b.student_nrc, b.student_dob || null, b.student_birthplace, b.state_region, b.township,
       b.student_phone, b.student_address, photo]
    );
    ok(res, { student_id: rows[0].student_id }, 201);
  } catch (err) {
    if (err.code === '23505') return fail(res, 'Seat number or NRC already exists', 409);
    throw err;
  }
}));

// Update student (was api.php?action=update)
router.put('/:id', checkUploadQuota, photoUpload.single('student_photo'), validatePhotoFiles, asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  const photo = req.file ? publicPath(req.file, 'photos') : null;
  if (!id) {
    if (photo) deleteUpload(photo);
    return fail(res, 'Invalid student ID', 400);
  }
  const b = req.body || {};
  let oldPhotoToDelete = null;

  const result = await withTransaction(async (client) => {
    if (photo) {
      const prev = await client.query('SELECT photo_url FROM students WHERE student_id = $1', [id]);
      if (prev.rows[0]?.photo_url && prev.rows[0].photo_url !== photo) {
        oldPhotoToDelete = prev.rows[0].photo_url;
      }
    }
    const upd = await client.query(
      `UPDATE students SET
         year=$2, academic_year=$3, seat_no=$4, entry_year=$5, student_email=$6,
         dormitory_preference=$7, selected_major=$8, student_name_mm=$9, student_name_en=$10,
         student_race=$11, student_religion=$12, student_nrc=$13, student_dob=$14,
         student_birthplace=$15, state_region=$16, township=$17, student_phone=$18,
         student_address=$19, photo_url=COALESCE($20, photo_url), status=$21
       WHERE student_id=$1 RETURNING student_id, photo_url`,
      [id, b.year, b.academic_year, b.seat_no, b.entry_year, b.student_email,
       b.dormitory_preference === '1' || b.dormitory === '1' ? 1 : 0, b.selected_major,
       b.student_name_mm, b.student_name_en, b.student_race, b.student_religion,
       b.student_nrc, b.student_dob || null, b.student_birthplace, b.state_region,
       b.township, b.student_phone, b.student_address, photo, b.status || 'approved']
    );
    if (!upd.rows.length) return null;

    // upsert parents when provided
    for (const prefix of ['father', 'mother']) {
      const nameMm = b[`${prefix}_name_mm`] ?? b[`${prefix}NameMm`];
      if (nameMm === undefined && b[`${prefix}_nrc`] === undefined) continue;
      await client.query(
        `INSERT INTO ${prefix}s (student_id, ${prefix}_name_mm, ${prefix}_name_en, ${prefix}_race,
           ${prefix}_religion, ${prefix}_nrc, ${prefix}_phone, ${prefix}_info, ${prefix}_deceased_year, ${prefix}_address)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         ON CONFLICT (student_id) DO UPDATE SET
           ${prefix}_name_mm=EXCLUDED.${prefix}_name_mm, ${prefix}_name_en=EXCLUDED.${prefix}_name_en,
           ${prefix}_race=EXCLUDED.${prefix}_race, ${prefix}_religion=EXCLUDED.${prefix}_religion,
           ${prefix}_nrc=EXCLUDED.${prefix}_nrc, ${prefix}_phone=EXCLUDED.${prefix}_phone,
           ${prefix}_info=EXCLUDED.${prefix}_info, ${prefix}_deceased_year=EXCLUDED.${prefix}_deceased_year,
           ${prefix}_address=EXCLUDED.${prefix}_address`,
        [id,
         b[`${prefix}_name_mm`] || null, b[`${prefix}_name_en`] || null, b[`${prefix}_race`] || null,
         b[`${prefix}_religion`] || null, b[`${prefix}_nrc`] || null, b[`${prefix}_phone`] || null,
         b[`${prefix}_info`] || null, b[`${prefix}_deceased_year`] ? parseInt(b[`${prefix}_deceased_year`], 10) : null,
         b[`${prefix}_address`] || null]
      );
    }
    return upd.rows[0];
  });

  if (!result) {
    if (photo) deleteUpload(photo);
    return fail(res, 'Student not found', 404);
  }
  if (oldPhotoToDelete) deleteUpload(oldPhotoToDelete);
  ok(res, { student_id: result.student_id });
}));

// Approve pending students (was api.php?action=approve_students)
router.post('/approve', asyncHandler(async (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter(Boolean) : [];
  if (!ids.length) return fail(res, 'No students selected', 422);

  const { rows } = await query(
    `UPDATE students SET status='approved' WHERE student_id = ANY($1) AND status='pending' RETURNING student_id, student_name_en, student_email`,
    [ids]
  );

  // Welcome emails (non-blocking)
  for (const s of rows) {
    sendWelcomeEmail(s.student_name_en, s.student_email).catch(e => console.error('[email]', e.message));
  }
  ok(res, { approved: rows.length });
}));

// Delete students (was api.php?action=delete) — removes files too
router.post('/delete', asyncHandler(async (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter(Boolean) : [];
  if (!ids.length) return fail(res, 'No students selected', 422);

  const { rows } = await query(
    `SELECT student_id, student_name_en, student_email, photo_url, payment_receipt_path,
            ${DOCUMENT_FIELDS.join(', ')}
     FROM students WHERE student_id = ANY($1)`,
    [ids]
  );

  await withTransaction(async (client) => {
    await client.query('DELETE FROM students WHERE student_id = ANY($1)', [ids]);
  });

  for (const s of rows) {
    deleteUpload(s.photo_url);
    deleteUpload(s.payment_receipt_path);
    for (const f of DOCUMENT_FIELDS) deleteUpload(s[f]);
    sendRejectionEmail(s.student_name_en, s.student_email).catch(e => console.error('[email]', e.message));
  }
  ok(res, { deleted: rows.length });
}));

export default router;
