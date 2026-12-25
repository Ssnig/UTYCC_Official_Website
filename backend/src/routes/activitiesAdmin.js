import { Router } from 'express';
import { query } from '../db.js';
import { ok, fail, asyncHandler, parsePositiveInt } from '../utils/helpers.js';
import { requireAdmin } from '../middleware/auth.js';
import { activityUpload, publicPath, deleteUpload, validateActivityFiles, checkUploadQuota } from '../middleware/upload.js';

const router = Router();
router.use(requireAdmin);

const TAGS = ['campus', 'community', 'innovation', 'events'];

// List (admin view — same data as public endpoint)
router.get('/', asyncHandler(async (_req, res) => {
  const { rows } = await query('SELECT * FROM activities ORDER BY created_at DESC');
  ok(res, { activities: rows });
}));

// Upload activity (was activity_api.php POST)
router.post('/', checkUploadQuota, activityUpload.single('image'), validateActivityFiles, asyncHandler(async (req, res) => {
  const { title_en, title_my, description_en, description_my, tag, activity_date } = req.body || {};
  if (!req.file) return fail(res, 'Image is required', 422);
  if (!title_en || !title_my) return fail(res, 'English and Myanmar titles are required', 422);

  const { rows } = await query(
    `INSERT INTO activities (image_url, title_en, title_my, description_en, description_my, tag, activity_date)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [
      publicPath(req.file, 'activities'),
      title_en, title_my,
      description_en || '', description_my || '',
      TAGS.includes(tag) ? tag : 'campus',
      activity_date || null,
    ]
  );
  ok(res, { activity: rows[0] }, 201);
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) return fail(res, 'Invalid activity ID', 400);
  const { rows } = await query('DELETE FROM activities WHERE id=$1 RETURNING image_url', [id]);
  if (!rows.length) return fail(res, 'Not found', 404);
  deleteUpload(rows[0].image_url);
  ok(res, { message: 'Deleted' });
}));

export default router;
