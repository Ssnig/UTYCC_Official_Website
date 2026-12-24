import { Router } from 'express';
import { query } from '../db.js';
import { ok, asyncHandler } from '../utils/helpers.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAdmin);

// Replaces Admin/check_update.php polling — returns students changed since `since`
router.get('/', asyncHandler(async (req, res) => {
  const since = req.query.since ? new Date(req.query.since) : new Date(Date.now() - 60_000);
  if (isNaN(since)) return ok(res, { changed: false, students: [], deleted: [] });

  const [updated, deleted] = await Promise.all([
    query(
      `SELECT s.student_id, s.status, s.updated_at FROM students s
       WHERE s.updated_at > $1 ORDER BY s.updated_at DESC LIMIT 100`, [since]),
    query(
      `SELECT entity_id AS student_id, created_at FROM change_log
       WHERE entity='students' AND action='delete' AND created_at > $1
       ORDER BY created_at DESC LIMIT 100`, [since]),
  ]);

  const changed = updated.rows.length > 0 || deleted.rows.length > 0;
  ok(res, {
    changed,
    students: updated.rows,
    deleted: deleted.rows.map(r => r.student_id),
    last_update: new Date().toISOString(),
  });
}));

export default router;
