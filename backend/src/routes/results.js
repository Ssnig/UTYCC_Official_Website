import { Router } from 'express';
import { query } from '../db.js';
import { ok, fail, asyncHandler, parsePositiveInt } from '../utils/helpers.js';
import { validateBody, examResultMetaSchema } from '../utils/validate.js';
import { requireAdmin } from '../middleware/auth.js';
import {
  resultUpload, publicPath, deleteUpload,
  validateResultFiles, checkUploadQuota, cleanupUploadedFiles,
} from '../middleware/upload.js';

const router = Router();
router.use(requireAdmin);

// List exam results (filters: year, semester, major)
router.get('/', asyncHandler(async (req, res) => {
  const { year, semester, major } = req.query;
  const conditions = [];
  const params = [];
  if (year) { params.push(String(year)); conditions.push(`year = $${params.length}`); }
  if (semester) { params.push(String(semester)); conditions.push(`semester = $${params.length}`); }
  if (major) { params.push(String(major).toUpperCase()); conditions.push(`major = $${params.length}`); }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await query(
    `SELECT * FROM exam_results ${where} ORDER BY year DESC, major, semester, uploaded_at DESC`, params);
  ok(res, { results: rows });
}));

// Upload one or more result images
router.post(
  '/',
  checkUploadQuota,
  resultUpload.array('result_image', 20),
  validateResultFiles,
  asyncHandler(async (req, res) => {
    const parsed = examResultMetaSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      await cleanupUploadedFiles(req);
      return fail(res, parsed.error.issues[0]?.message || 'year, semester and major are required', 422);
    }
    const files = req.files || [];
    if (!files.length) return fail(res, 'No files uploaded', 422);

    const { year, semester, major } = parsed.data;
    try {
      const inserted = [];
      for (const f of files) {
        const { rows } = await query(
          'INSERT INTO exam_results (year, semester, major, image_path) VALUES ($1,$2,$3,$4) RETURNING *',
          [year, semester, major, publicPath(f, 'results')]
        );
        inserted.push(rows[0]);
      }
      ok(res, { results: inserted }, 201);
    } catch (err) {
      await cleanupUploadedFiles(req);
      throw err;
    }
  })
);

// Update metadata
router.put('/:id', validateBody(examResultMetaSchema), asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) return fail(res, 'Invalid result ID', 400);

  const { year, semester, major } = req.body;
  const { rows } = await query(
    'UPDATE exam_results SET year=$2, semester=$3, major=$4 WHERE id=$1 RETURNING *',
    [id, year, semester, major]
  );
  if (!rows.length) return fail(res, 'Result not found', 404);
  ok(res, { result: rows[0] });
}));

// Delete
router.delete('/:id', asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) return fail(res, 'Invalid result ID', 400);

  const { rows } = await query('DELETE FROM exam_results WHERE id=$1 RETURNING image_path', [id]);
  if (!rows.length) return fail(res, 'Result not found', 404);
  deleteUpload(rows[0].image_path);
  ok(res, { message: 'Deleted' });
}));

export default router;
