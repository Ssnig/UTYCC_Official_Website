import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { query } from '../db.js';
import { ok, fail, asyncHandler, parsePositiveInt } from '../utils/helpers.js';
import { requireAdmin } from '../middleware/auth.js';
import { sendSupportReplyEmail } from '../services/email.js';

const router = Router();
router.use(requireAdmin);

const replyLimiter = rateLimit({ windowMs: 60_000, max: 20, standardHeaders: true, legacyHeaders: false });

router.get('/', asyncHandler(async (req, res) => {
  const { q } = req.query;
  const params = [];
  let where = '';
  if (q) {
    params.push(`%${q}%`);
    where = `WHERE student_name ILIKE $1 OR student_email ILIKE $1 OR message ILIKE $1`;
  }
  const { rows } = await query(
    `SELECT * FROM feedback ${where} ORDER BY submitted_at DESC LIMIT 500`, params);
  ok(res, { feedback: rows });
}));

// Reply to feedback — sends email (was support.php + send_email.php)
router.post('/:id/reply', replyLimiter, asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) return fail(res, 'Invalid feedback ID', 400);
  const { reply_message, email_subject } = req.body || {};
  if (typeof reply_message !== 'string' || !reply_message.trim() || reply_message.length > 10000) {
    return fail(res, 'Reply message must be a non-empty string (max 10000 chars)', 422);
  }
  if (email_subject !== undefined && email_subject !== null && (typeof email_subject !== 'string' || email_subject.length > 200)) {
    return fail(res, 'Email subject must be a string (max 200 chars)', 422);
  }

  const { rows } = await query('SELECT * FROM feedback WHERE feedback_id=$1', [id]);
  const fb = rows[0];
  if (!fb) return fail(res, 'Feedback not found', 404);

  await sendSupportReplyEmail(fb.student_name, fb.student_email, email_subject || undefined, reply_message, fb.message);

  await query(
    'UPDATE feedback SET reply_message=$2, replied_at=now() WHERE feedback_id=$1',
    [fb.feedback_id, reply_message.trim()]
  );
  ok(res, { message: 'Reply sent' });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) return fail(res, 'Invalid feedback ID', 400);
  const { rowCount } = await query('DELETE FROM feedback WHERE feedback_id=$1', [id]);
  if (!rowCount) return fail(res, 'Not found', 404);
  ok(res, { message: 'Deleted' });
}));

export default router;
