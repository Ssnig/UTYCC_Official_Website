import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { query } from '../db.js';
import { ok, fail, asyncHandler } from '../utils/helpers.js';

const router = Router();

const feedbackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many submissions. Please try again later.' },
});

// Public feedback submission (was Rform/feedback.php — had CSRF token + PRG)
router.post('/', feedbackLimiter, asyncHandler(async (req, res) => {
  const { name, email, comments, website } = req.body || {};
  // Honeypot: bots fill the hidden "website" field
  if (website) return ok(res, { message: 'Thank you for your feedback!' });

  const student_name = String(name || '').trim().slice(0, 255);
  const student_email = String(email || '').trim().slice(0, 255);
  const message = String(comments || '').trim();

  if (!student_name || !student_email || !message) {
    return fail(res, 'Name, email and message are required', 422);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student_email)) {
    return fail(res, 'Invalid email address', 422);
  }
  if (message.length > 5000) return fail(res, 'Message is too long', 422);

  await query(
    'INSERT INTO feedback (student_name, student_email, message) VALUES ($1, $2, $3)',
    [student_name, student_email, message]
  );
  ok(res, { message: 'Thank you for your feedback!' });
}));

export default router;
