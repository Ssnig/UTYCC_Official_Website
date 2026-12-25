import { Router } from 'express';
import { query, withTransaction } from '../db.js';
import { ok, fail, asyncHandler, DOCUMENT_FIELDS, PAYMENT_STATUSES, parsePositiveInt, parseBoundedInt } from '../utils/helpers.js';
import { validateBody, idsArraySchema } from '../utils/validate.js';
import { requireAdmin } from '../middleware/auth.js';
import {
  photoUpload, publicPath, deleteUpload,
  validatePhotoFiles, checkUploadQuota, cleanupUploadedFiles,
} from '../middleware/upload.js';
import { sendWelcomeEmail, sendRejectionEmail } from '../services/email.js';

const router = Router();
router.use(requireAdmin);

const STUDENT_SELECT = `
  SELECT s.*,
    to_char(s.student_dob, 'YYYY-MM-DD') AS student_dob_text,
    f.father_name_mm, f.father_name_en, f.father_race, f.father_religion,
    f.father_nrc, f.father_phone, f.father_info, f.father_deceased_year, f.father_address,
    m.mother_name_mm, m.mother_name_en, m.mother_race, m.mother_religion,
    m.mother_nrc, m.mother_phone, m.mother_info, m.mother_deceased_year, m.mother_address
  FROM students s
  LEFT JOIN fathers f ON f.student_id = s.student_id
  LEFT JOIN mothers m ON m.student_id = s.student_id`;

const PARENT_FIELDS = ['name_mm', 'name_en', 'race', 'religion', 'nrc', 'phone', 'info', 'deceased_year', 'address'];

function studentDto(row) {
  if (!row) return null;
  const {
    student_dob_text,
    father_name_mm, father_name_en, father_race, father_religion,
    father_nrc, father_phone, father_info, father_deceased_year, father_address,
    mother_name_mm, mother_name_en, mother_race, mother_religion,
    mother_nrc, mother_phone, mother_info, mother_deceased_year, mother_address,
    ...student
  } = row;
  return {
    ...student,
    student_dob: student_dob_text ?? student.student_dob ?? null,
    father: {
      name_mm: father_name_mm, name_en: father_name_en, race: father_race, religion: father_religion,
      nrc: father_nrc, phone: father_phone, info: father_info, deceased_year: father_deceased_year,
      address: father_address,
    },
    mother: {
      name_mm: mother_name_mm, name_en: mother_name_en, race: mother_race, religion: mother_religion,
      nrc: mother_nrc, phone: mother_phone, info: mother_info, deceased_year: mother_deceased_year,
      address: mother_address,
    },
  };
}

// List students — filters: status, q (name/seat/nrc/email), major, year; pagination
router.get('/', asyncHandler(async (req, res) => {
  const { status, q, major, year, page = '1', limit = '20' } = req.query;
  const conditions = [];
  const params = [];

  if (status) { params.push(String(status)); conditions.push(`s.status = $${params.length}`); }
  if (year) { params.push(String(year)); conditions.push(`s.year = $${params.length}`); }
  if (major) { params.push(String(major).toUpperCase()); conditions.push(`s.selected_major = $${params.length}`); }
  if (q) {
    params.push(`%${String(q)}%`);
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

// Create student manually
router.post(
  '/',
  checkUploadQuota,
  photoUpload.single('student_photo'),
  validatePhotoFiles,
  asyncHandler(async (req, res) => {
    const b = req.body || {};
    if (!b.student_name_mm || !b.seat_no || !b.student_nrc) {
      await cleanupUploadedFiles(req);
      return fail(res, 'student_name_mm, seat_no and student_nrc are required', 422);
    }
    if (b.payment_status && !PAYMENT_STATUSES.includes(b.payment_status)) {
      await cleanupUploadedFiles(req);
      return fail(res, 'Invalid payment_status', 422);
    }
    try {
      const photo = req.file ? publicPath(req.file, 'photos') : null;
      const { rows } = await query(
        `INSERT INTO students (year, academic_year, seat_no, entry_year, student_email, dormitory_preference,
          preferences, selected_major, student_name_mm, student_name_en, student_race, student_religion,
          student_nrc, student_dob, student_birthplace, state_region, township, student_phone,
          student_address, photo_url, status, payment_status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)
         RETURNING student_id`,
        [b.year || null, b.academic_year || null, b.seat_no, b.entry_year || null, b.student_email || null,
         b.dormitory_preference === '1' || b.dormitory === '1' ? 1 : 0,
         b.preferences ? JSON.stringify(b.preferences) : null, b.selected_major || null,
         b.student_name_mm, b.student_name_en || null, b.student_race || null, b.student_religion || null,
         b.student_nrc, b.student_dob || null, b.student_birthplace || null, b.state_region || null,
         b.township || null, b.student_phone || null, b.student_address || null, photo,
         b.status === 'pending' ? 'pending' : 'approved',
         b.payment_status || 'pending']
      );
      ok(res, { student_id: rows[0].student_id }, 201);
    } catch (err) {
      await cleanupUploadedFiles(req);
      if (err.code === '23505') return fail(res, 'Seat number or NRC already exists', 409);
      throw err;
    }
  })
);

// Update student (preserves unprovided parent fields safely)
router.put(
  '/:id',
  checkUploadQuota,
  photoUpload.single('student_photo'),
  validatePhotoFiles,
  asyncHandler(async (req, res) => {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      await cleanupUploadedFiles(req);
      return fail(res, 'Invalid student ID', 400);
    }
    const b = req.body || {};
    if (b.payment_status !== undefined && b.payment_status !== '' && !PAYMENT_STATUSES.includes(b.payment_status)) {
      await cleanupUploadedFiles(req);
      return fail(res, 'Invalid payment_status', 422);
    }
    const photo = req.file ? publicPath(req.file, 'photos') : null;

    try {
      const result = await withTransaction(async (client) => {
        const existingRes = await client.query('SELECT photo_url, payment_status FROM students WHERE student_id = $1', [id]);
        if (!existingRes.rows.length) return null;
        const prevPhoto = existingRes.rows[0].photo_url;
        const nextPaymentStatus = b.payment_status ? b.payment_status : existingRes.rows[0].payment_status;

        const upd = await client.query(
          `UPDATE students SET
             year=$2, academic_year=$3, seat_no=$4, entry_year=$5, student_email=$6,
             dormitory_preference=$7, selected_major=$8, student_name_mm=$9, student_name_en=$10,
             student_race=$11, student_religion=$12, student_nrc=$13, student_dob=$14,
             student_birthplace=$15, state_region=$16, township=$17, student_phone=$18,
             student_address=$19, photo_url=COALESCE($20, photo_url), status=$21, payment_status=$22
           WHERE student_id=$1 RETURNING student_id`,
          [id, b.year || null, b.academic_year || null, b.seat_no, b.entry_year || null, b.student_email || null,
           b.dormitory_preference === '1' || b.dormitory === '1' ? 1 : 0, b.selected_major || null,
           b.student_name_mm, b.student_name_en || null, b.student_race || null, b.student_religion || null,
           b.student_nrc, b.student_dob || null, b.student_birthplace || null, b.state_region || null,
           b.township || null, b.student_phone || null, b.student_address || null, photo,
           b.status === 'pending' ? 'pending' : 'approved', nextPaymentStatus]
        );

        // Upsert parents while preserving any parent columns not included in request body
        for (const prefix of ['father', 'mother']) {
          const hasAny = PARENT_FIELDS.some(f => Object.prototype.hasOwnProperty.call(b, `${prefix}_${f}`));
          if (!hasAny) continue;

          const existingParent = await client.query(`SELECT * FROM ${prefix}s WHERE student_id = $1`, [id]);
          const cur = existingParent.rows[0] || {};
          const merged = {};
          for (const f of PARENT_FIELDS) {
            const key = `${prefix}_${f}`;
            if (Object.prototype.hasOwnProperty.call(b, key)) {
              if (f === 'deceased_year') {
                merged[f] = b[key] ? (parseInt(b[key], 10) || null) : null;
              } else {
                merged[f] = b[key] === '' ? null : b[key];
              }
            } else {
              merged[f] = cur[key] ?? null;
            }
          }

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
            [id, merged.name_mm, merged.name_en, merged.race, merged.religion,
             merged.nrc, merged.phone, merged.info, merged.deceased_year, merged.address]
          );
        }

        return { student_id: upd.rows[0].student_id, prevPhoto };
      });

      if (!result) {
        await cleanupUploadedFiles(req);
        return fail(res, 'Student not found', 404);
      }
      if (photo && result.prevPhoto && result.prevPhoto !== photo) deleteUpload(result.prevPhoto);
      ok(res, { student_id: result.student_id });
    } catch (err) {
      await cleanupUploadedFiles(req);
      if (err.code === '23505') return fail(res, 'Seat number or NRC already exists', 409);
      throw err;
    }
  })
);

// Approve pending students — auto-promotes submitted payment receipts to 'paid'
router.post('/approve', validateBody(idsArraySchema), asyncHandler(async (req, res) => {
  const { ids } = req.body;
  const { rows } = await query(
    `UPDATE students
     SET status = 'approved',
         payment_status = CASE WHEN payment_status = 'submitted' THEN 'paid' ELSE payment_status END
     WHERE student_id = ANY($1) AND status = 'pending'
     RETURNING student_id, student_name_en, student_email`,
    [ids]
  );

  for (const s of rows) {
    sendWelcomeEmail(s.student_name_en, s.student_email).catch(e => console.error('[email]', e.message));
  }
  ok(res, { approved: rows.length });
}));

// Delete students — removes files too; rejection email sent ONLY for pending applications
router.post('/delete', validateBody(idsArraySchema), asyncHandler(async (req, res) => {
  const { ids } = req.body;
  const { rows } = await query(
    `SELECT student_id, status, student_name_en, student_email,
            photo_url, hostel_photo_url, payment_receipt_path,
            ${DOCUMENT_FIELDS.join(', ')}
     FROM students WHERE student_id = ANY($1)`,
    [ids]
  );

  await withTransaction(async (client) => {
    await client.query('DELETE FROM students WHERE student_id = ANY($1)', [ids]);
  });

  for (const s of rows) {
    deleteUpload(s.photo_url);
    deleteUpload(s.hostel_photo_url);
    deleteUpload(s.payment_receipt_path);
    for (const f of DOCUMENT_FIELDS) deleteUpload(s[f]);
    if (s.status === 'pending') {
      sendRejectionEmail(s.student_name_en, s.student_email).catch(e => console.error('[email]', e.message));
    }
  }
  ok(res, { deleted: rows.length });
}));

export default router;
