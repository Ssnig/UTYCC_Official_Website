import { Router } from 'express';
import { query } from '../db.js';
import { ok, fail, asyncHandler, parsePositiveInt } from '../utils/helpers.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAdmin);

router.get('/', asyncHandler(async (req, res) => {
  const { q, sort = 'newest' } = req.query;
  const conditions = [];
  const params = [];
  if (q) {
    params.push(`%${q}%`);
    conditions.push(`(student_name_mm ILIKE $${params.length} OR seat_no ILIKE $${params.length}
      OR nrc ILIKE $${params.length} OR sequence_no ILIKE $${params.length})`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const order = sort === 'oldest' ? 'ASC' : 'DESC';
  const { rows } = await query(
    `SELECT * FROM pre_approved_students ${where} ORDER BY id ${order} LIMIT 500`, params);
  ok(res, { students: rows });
}));

router.post('/', asyncHandler(async (req, res) => {
  const { sequence_no, seat_no, student_name_mm, nrc, dob, is_applying } = req.body || {};
  if (!sequence_no || !seat_no || !student_name_mm || !nrc || !dob) {
    return fail(res, 'All fields are required', 422);
  }
  try {
    const { rows } = await query(
      `INSERT INTO pre_approved_students (sequence_no, seat_no, student_name_mm, nrc, dob, is_applying)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [sequence_no, seat_no, student_name_mm, nrc, dob, !!is_applying]
    );
    ok(res, { student: rows[0] }, 201);
  } catch (err) {
    if (err.code === '23505') return fail(res, 'Duplicate sequence_no, seat_no or NRC', 409);
    throw err;
  }
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) return fail(res, 'Invalid ID', 400);
  const { sequence_no, seat_no, student_name_mm, nrc, dob, is_applying } = req.body || {};
  const { rows } = await query(
    `UPDATE pre_approved_students SET sequence_no=$2, seat_no=$3, student_name_mm=$4, nrc=$5, dob=$6, is_applying=$7
     WHERE id=$1 RETURNING *`,
    [id, sequence_no, seat_no, student_name_mm, nrc, dob, !!is_applying]
  );
  if (!rows.length) return fail(res, 'Not found', 404);
  ok(res, { student: rows[0] });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) return fail(res, 'Invalid ID', 400);
  const { rowCount } = await query('DELETE FROM pre_approved_students WHERE id=$1', [id]);
  if (!rowCount) return fail(res, 'Not found', 404);
  ok(res, { message: 'Deleted' });
}));

export default router;
