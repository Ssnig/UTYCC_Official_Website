import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { query } from '../db.js';
import { ok, fail, asyncHandler } from '../utils/helpers.js';
import { parsePositiveIntId, validateBody, feedbackReplySchema } from '../utils/validate.js';
import { requireAdmin, requireTrustedOrigin } from '../middleware/auth.js';
import { sendSupportReplyEmail } from '../services/email.js';

const router = Router();
router.use(requireTrustedOrigin);
router.use(requireAdmin);

const replyLimiter = rateLimit({ windowMs: 60_000, max: 20, standardHeaders: true, legacyHeaders: false });

router.get('/', asyncHandler(async (req, res) => {
  const { q } = req.query;
  const params = [];
  let where = '';
  if (q) {
    params.push(`%${String(q)}%`);
    where = `WHERE student_name ILIKE $1 OR student_email ILIKE $1 OR message ILIKE $1`;
  }
  const { rows } = await query(
    `SELECT * FROM feedback ${where} ORDER BY submitted_at DESC LIMIT 500`, params);
  ok(res, { feedback: rows });
}));

// Reply to feedback — sends email
router.post('/:id/reply', replyLimiter, validateBody(feedbackReplySchema), asyncHandler(async (req, res) => {
  const id = parsePositiveIntId(req.params.id);
  if (!id) return fail(res, 'Invalid feedback ID', 400);

  const { reply_message, email_subject } = req.body;

  const { rows } = await query('SELECT * FROM feedback WHERE feedback_id=$1', [id]);
  const fb = rows[0];
  if (!fb) return fail(res, 'Feedback not found', 404);

  await sendSupportReplyEmail(fb.student_name, fb.student_email, email_subject, reply_message, fb.message);

  await query(
    'UPDATE feedback SET reply_message=$2, replied_at=now() WHERE feedback_id=$1',
    [fb.feedback_id, reply_message]
  );
  ok(res, { message: 'Reply sent' });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const id = parsePositiveIntId(req.params.id);
  if (!id) return fail(res, 'Invalid feedback ID', 400);

  const { rowCount } = await query('DELETE FROM feedback WHERE feedback_id=$1', [id]);
  if (!rowCount) return fail(res, 'Not found', 404);
  ok(res, { message: 'Deleted' });
}));

export default router;
