import { Router } from 'express';
import { query } from '../db.js';
import { ok, fail, asyncHandler } from '../utils/helpers.js';
import { parsePositiveIntId, activityCreateSchema } from '../utils/validate.js';
import { requireAdmin, requireTrustedOrigin } from '../middleware/auth.js';
import {
  activityUpload, publicPath, deleteUpload,
  verifyUploadedFiles, cleanupUploadedFiles, IMAGE_MIMES,
} from '../middleware/upload.js';

const router = Router();
router.use(requireTrustedOrigin);
router.use(requireAdmin);

// List (admin view — same data as public endpoint)
router.get('/', asyncHandler(async (_req, res) => {
  const { rows } = await query('SELECT * FROM activities ORDER BY created_at DESC');
  ok(res, { activities: rows });
}));

// Upload activity
router.post('/', activityUpload.single('image'), verifyUploadedFiles(IMAGE_MIMES), asyncHandler(async (req, res) => {
  if (!req.file) return fail(res, 'Image is required', 422);

  const parsed = activityCreateSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    await cleanupUploadedFiles(req);
    return fail(res, parsed.error.issues[0]?.message || 'Validation failed', 422);
  }

  const { title_en, title_my, description_en, description_my, tag, activity_date } = parsed.data;
  try {
    const { rows } = await query(
      `INSERT INTO activities (image_url, title_en, title_my, description_en, description_my, tag, activity_date)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [
        publicPath(req.file, 'activities'),
        title_en, title_my,
        description_en, description_my,
        tag, activity_date,
      ]
    );
    ok(res, { activity: rows[0] }, 201);
  } catch (err) {
    await cleanupUploadedFiles(req);
    throw err;
  }
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const id = parsePositiveIntId(req.params.id);
  if (!id) return fail(res, 'Invalid activity ID', 400);

  const { rows } = await query('DELETE FROM activities WHERE id=$1 RETURNING image_url', [id]);
  if (!rows.length) return fail(res, 'Not found', 404);
  deleteUpload(rows[0].image_url);
  ok(res, { message: 'Deleted' });
}));

export default router;
