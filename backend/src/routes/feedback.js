import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { query } from '../db.js';
import { ok, asyncHandler } from '../utils/helpers.js';
import { validateBody, feedbackSubmitSchema } from '../utils/validate.js';

const router = Router();

const feedbackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many submissions. Please try again later.' },
});

function honeypotGuard(req, res, next) {
  // Bots fill the hidden "website" field — succeed silently without storing
  if (req.body?.website) {
    return ok(res, { message: 'Thank you for your feedback!' });
  }
  next();
}

// Public feedback submission
router.post('/', feedbackLimiter, honeypotGuard, validateBody(feedbackSubmitSchema), asyncHandler(async (req, res) => {
  const { name, email, comments } = req.body;

  await query(
    'INSERT INTO feedback (student_name, student_email, message) VALUES ($1, $2, $3)',
    [name, email, comments]
  );
  ok(res, { message: 'Thank you for your feedback!' });
}));

export default router;
