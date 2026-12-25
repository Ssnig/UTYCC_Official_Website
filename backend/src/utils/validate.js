import { z } from 'zod';
import { MAJORS, ACADEMIC_YEARS, PAYMENT_STATUSES } from './helpers.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isUuid(raw) {
  return typeof raw === 'string' && UUID_RE.test(raw);
}

export function parsePositiveIntId(raw) {
  const s = String(raw ?? '').trim();
  if (!/^\d+$/.test(s)) return null;
  const n = Number(s);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function validateBody(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body ?? {});
    if (!parsed.success) {
      const errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.length ? issue.path.join('.') : '_root';
        if (!errors[key]) errors[key] = issue.message;
      }
      return res.status(422).json({
        success: false,
        error: parsed.error.issues[0]?.message || 'Validation failed',
        errors,
      });
    }
    req.body = parsed.data;
    next();
  };
}

// Allowlisted personal info fields stored in registration_drafts.data.personal
export const PERSONAL_FIELDS = [
  'year', 'academic_year', 'seat_no', 'entry_year', 'student_email',
  'student_name_mm', 'student_name_en', 'student_race', 'student_religion',
  'student_nrc', 'student_nrc_applying', 'student_dob', 'student_birthplace',
  'state_region', 'township', 'student_phone', 'student_address', 'date',
  'father_deceased', 'father_deceased_year', 'father_name_mm', 'father_name_en',
  'father_race', 'father_religion', 'father_nrc', 'father_phone', 'father_info', 'father_address',
  'mother_deceased', 'mother_deceased_year', 'mother_name_mm', 'mother_name_en',
  'mother_race', 'mother_religion', 'mother_nrc', 'mother_phone', 'mother_info', 'mother_address',
];

export function pickPersonalFields(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const key of PERSONAL_FIELDS) {
    if (raw[key] !== undefined && raw[key] !== null) {
      out[key] = String(raw[key]).trim().slice(0, 500);
    }
  }
  return out;
}

const dateStr = z.string().trim().regex(DATE_RE, 'Invalid date format (YYYY-MM-DD)').refine(
  (v) => {
    const [y, m, d] = v.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  },
  'Invalid calendar date'
);

export const verifyNewSchema = z.object({
  sequence_no: z.string().trim().min(1, 'sequence_no is required').max(100),
  seat_no: z.string().trim().min(1, 'seat_no is required').max(100),
  student_name_mm: z.string().trim().min(1, 'student_name_mm is required').max(255),
  nrc: z.string().trim().min(1, 'nrc is required').max(100),
  dob: dateStr,
});

export const verifyReturningSchema = z.object({
  student_name_mm: z.string().trim().min(1, 'student_name_mm is required').max(255),
  previous_seat_no: z.string().trim().min(1, 'previous_seat_no is required').max(50),
  current_seat_no: z.string().trim().min(1, 'current_seat_no is required').max(50),
  student_nrc: z.string().trim().min(1, 'student_nrc is required').max(100),
  student_dob: dateStr,
  academic_year: z.enum(ACADEMIC_YEARS, { message: 'Invalid academic year' }),
  major: z.string().trim().transform(v => v.toUpperCase()).refine(v => MAJORS.includes(v), 'Invalid major'),
});

export const accommodationSchema = z.object({
  dormitory: z.union([z.literal('0'), z.literal('1'), z.number().int().min(0).max(1)]).transform(String),
});

export const paymentChoiceSchema = z.object({
  choice: z.enum(['submitted', 'paid', 'later'], { message: 'Invalid payment choice' }),
});

export const preApprovedSchema = z.object({
  sequence_no: z.string().trim().min(1, 'Sequence no is required').max(255),
  seat_no: z.string().trim().min(1, 'Seat no is required').max(255),
  student_name_mm: z.string().trim().min(1, 'Student name is required').max(255),
  nrc: z.string().trim().min(1, 'NRC is required').max(255),
  dob: dateStr,
  is_applying: z.boolean().optional().default(false),
});

export const examResultMetaSchema = z.object({
  year: z.string().trim().min(1, 'Year is required').max(10),
  semester: z.string().trim().min(1, 'Semester is required').max(10),
  major: z.string().trim().transform(v => v.toUpperCase()).refine(v => MAJORS.includes(v), 'Invalid major'),
});

export const settingsUpdateSchema = z.object({
  enrollment_status: z.enum(['open', 'closed']).optional(),
  announcement_status: z.enum(['enabled', 'disabled']).optional(),
  announcement_text: z.string().max(1000, 'Announcement text too long (max 1000 chars)').optional(),
});

export const statsUpdateSchema = z.object({
  students_stat: z.union([z.string(), z.number()]).optional()
    .transform(v => (v === undefined ? undefined : String(v).trim()))
    .refine(v => v === undefined || (/^\d+$/.test(v) && Number(v) >= 0 && Number(v) <= 10_000_000), 'students_stat must be a non-negative integer'),
  acceptance_rate_stat: z.union([z.string(), z.number()]).optional()
    .transform(v => (v === undefined ? undefined : String(v).trim()))
    .refine(v => v === undefined || (/^\d+(\.\d+)?$/.test(v) && Number(v) >= 0 && Number(v) <= 100), 'acceptance_rate_stat must be between 0 and 100'),
});

export const feedbackSubmitSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(255),
  email: z.string().trim().max(255).regex(EMAIL_RE, 'Invalid email address'),
  comments: z.string().trim().min(1, 'Message is required').max(5000, 'Message is too long'),
  website: z.string().optional(),
});

export const feedbackReplySchema = z.object({
  reply_message: z.string().trim().min(1, 'Reply message is required').max(5000),
  email_subject: z.string().trim().max(200).optional(),
});

export const activityCreateSchema = z.object({
  title_en: z.string().trim().min(1, 'English title is required').max(255),
  title_my: z.string().trim().min(1, 'Myanmar title is required').max(255),
  description_en: z.string().trim().max(2000).optional().default(''),
  description_my: z.string().trim().max(2000).optional().default(''),
  tag: z.enum(['campus', 'community', 'innovation', 'events']).optional().default('campus'),
  activity_date: z.union([dateStr, z.literal(''), z.null()]).optional().transform(v => (v ? v : null)),
});

export const adminCreateSchema = z.object({
  username: z.string().trim().min(3, 'Username must be at least 3 characters').max(50).regex(/^[A-Za-z0-9_.-]+$/, 'Username may only contain letters, numbers, _, ., -'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72, 'Password must be at most 72 characters'),
  is_super_admin: z.boolean().optional().default(false),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required').max(72),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(72, 'New password must be at most 72 characters'),
});

export const idsArraySchema = z.object({
  ids: z.array(z.coerce.number().int().positive().max(2147483647)).min(1, 'No students selected').max(200, 'Too many IDs'),
});

export const paymentStatusEnum = z.enum(PAYMENT_STATUSES);
