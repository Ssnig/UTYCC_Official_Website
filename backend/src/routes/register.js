import { Router } from 'express';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { query, withTransaction } from '../db.js';
import { config } from '../config.js';
import {
  ok, fail, asyncHandler, normalize, myanmarDigitsToAscii, nrcMatches,
  MAJORS, DOCUMENT_FIELDS, NRC_PENDING, currentAcademicSession,
} from '../utils/helpers.js';
import {
  isUuid, validateBody, pickPersonalFields,
  verifyNewSchema, verifyReturningSchema,
  accommodationSchema, paymentChoiceSchema,
} from '../utils/validate.js';
import {
  photoUpload, documentUpload, receiptUpload, publicPath, deleteUpload,
  validatePhotoFiles, validateDocumentFiles, validateReceiptFiles,
  checkUploadQuota, cleanupUploadedFiles,
} from '../middleware/upload.js';
import { setDraftCookie, clearDraftCookie, verifyDraftCookie } from '../middleware/draftAuth.js';
import { sendVerificationOtpEmail } from '../services/email.js';

const router = Router();

const verifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many attempts. Please try again later.' },
});

const perStudentVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const nrc = typeof req.body?.student_nrc === 'string' ? normalize(req.body.student_nrc).toLowerCase() : '';
    const seat = typeof req.body?.previous_seat_no === 'string' ? normalize(req.body.previous_seat_no).toLowerCase() : '';
    const challenge = typeof req.body?.challengeId === 'string' ? req.body.challengeId.trim().toLowerCase() : '';
    if (challenge) return `otp:${challenge}`;
    if (nrc || seat) return `ret:${nrc}:${seat}`;
    return `ip:${req.ip}`;
  },
  message: { success: false, error: 'Too many verification attempts for this record. Please wait 15 minutes.' },
});

const draftLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many draft requests. Please slow down.' },
});

const draftUploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many file uploads. Please try again later.' },
});

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many submission attempts. Please try again later.' },
});

function maskEmail(email) {
  const [local, domain] = String(email || '').split('@');
  if (!local || !domain) return '***';
  const visible = local.length <= 2 ? local[0] : `${local[0]}${'*'.repeat(Math.min(local.length - 2, 5))}${local[local.length - 1]}`;
  return `${visible}@${domain}`;
}

// ---------- middleware & helpers ----------

const requireEnrollmentOpen = asyncHandler(async (_req, res, next) => {
  const { rows } = await query(
    "SELECT setting_value FROM site_settings WHERE setting_key = 'enrollment_status'"
  );
  if (rows[0]?.setting_value === 'closed') {
    return fail(res, 'Admissions are currently closed.', 403);
  }
  next();
});

async function getDraft(id) {
  if (!isUuid(id)) return null;
  const { rows } = await query(
    "SELECT * FROM registration_drafts WHERE id = $1 AND status = 'in_progress' AND expires_at > now()",
    [id]
  );
  return rows[0] || null;
}

const requireActiveDraft = asyncHandler(async (req, res, next) => {
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cache-Control', 'no-store');
  if (!isUuid(req.params.id)) {
    return fail(res, 'Invalid draft ID', 400);
  }
  const boundDraftId = verifyDraftCookie(req);
  if (!boundDraftId || boundDraftId !== req.params.id) {
    return fail(res, 'Draft session unauthorized or expired. Please verify your details again.', 403);
  }
  const draft = await getDraft(req.params.id);
  if (!draft) return fail(res, 'Draft not found or expired', 404);
  req.draft = draft;
  next();
});

const requireHostelEligible = (req, res, next) => {
  if (req.draft?.data?.accommodation?.dormitory !== true) {
    return fail(res, 'Hostel photo not required', 400);
  }
  next();
};

async function saveDraft(draft, data, files) {
  await query(
    'UPDATE registration_drafts SET data = $2, files = $3, updated_at = now() WHERE id = $1',
    [draft.id, JSON.stringify(data), JSON.stringify(files)]
  );
}

export async function cleanupExpiredDrafts() {
  try {
    const { rows } = await query(
      `SELECT id, files, data
       FROM registration_drafts
       WHERE status = 'in_progress' AND expires_at <= now()`
    );
    for (const row of rows) {
      const existingStudentPhoto = row.data?.student?.photo_url;
      for (const filePath of Object.values(row.files || {})) {
        if (typeof filePath === 'string' && filePath !== existingStudentPhoto) {
          deleteUpload(filePath);
        }
      }
    }
    if (rows.length) {
      const ids = rows.map((r) => r.id);
      await query(
        `UPDATE registration_drafts
         SET status = 'expired', data = '{}'::jsonb, files = '{}'::jsonb, updated_at = now()
         WHERE id = ANY($1::uuid[])`,
        [ids]
      );
      console.log(`[cleanup] expired and scrubbed ${rows.length} stale registration draft(s)`);
    }

    // Scrub any legacy submitted/expired rows still holding PII, and purge old stubs past retention
    await query(
      `UPDATE registration_drafts
       SET data = '{}'::jsonb, files = '{}'::jsonb
       WHERE status IN ('submitted', 'expired')
         AND (data <> '{}'::jsonb OR files <> '{}'::jsonb)`
    );
    await query(
      `DELETE FROM registration_drafts
       WHERE status IN ('submitted', 'expired')
         AND updated_at <= now() - ($1::int * INTERVAL '1 day')`,
      [config.draftRetentionDays]
    );
    await query('DELETE FROM returning_verification_otps WHERE expires_at <= now() OR consumed_at IS NOT NULL');
    await query("DELETE FROM change_log WHERE created_at <= now() - INTERVAL '30 days'");
  } catch (err) {
    console.error('[cleanup] failed to clean expired drafts:', err.message);
  }
}

export function startDraftCleanupScheduler(intervalMs = 60 * 60 * 1000) {
  cleanupExpiredDrafts();
  const timer = setInterval(cleanupExpiredDrafts, intervalMs);
  timer.unref();
  return timer;
}

const MYANMAR_RE = /^[\u1000-\u109F\u1040-\u104F\s.,()'-]+$/u;
const ENGLISH_RE = /^[A-Za-z\s.,'()-]+$/;
const PHONE_RE = /^09\d{7,9}$/;
const SESSION_RE = /^\d{4}-\d{4}$/;

/**
 * Ensures client-supplied personal fields cannot tamper with verified identity
 * fields from `pre_approved` (new students) or `student` (returning students).
 */
function verifyAndCanonicalizeIdentity(draft, personal) {
  if (draft.kind === 'new') {
    const pre = draft.data?.pre_approved;
    if (!pre) return { ok: false, error: 'Verified pre-approved record is missing from draft' };

    const preDob = String(pre.dob || '').slice(0, 10);
    const inputDob = String(personal.student_dob || '').slice(0, 10);
    const nrcOk = pre.nrc === NRC_PENDING
      ? Boolean(personal.student_nrc && String(personal.student_nrc).trim())
      : nrcMatches(personal.student_nrc, pre.nrc);

    const matches =
      normalize(personal.seat_no) === normalize(pre.seat_no) &&
      normalize(personal.student_name_mm) === normalize(pre.student_name_mm) &&
      inputDob === preDob &&
      nrcOk;

    if (!matches) {
      return { ok: false, error: 'Identity fields do not match your verified pre-approved record' };
    }

    personal.seat_no = pre.seat_no;
    personal.student_name_mm = pre.student_name_mm;
    personal.student_dob = preDob;
    if (pre.nrc !== NRC_PENDING) {
      personal.student_nrc = pre.nrc;
    }
    return { ok: true };
  }

  if (draft.kind === 'returning') {
    const stu = draft.data?.student;
    if (!stu) return { ok: false, error: 'Verified student record is missing from draft' };

    if (personal.student_name_mm && normalize(personal.student_name_mm) !== normalize(stu.student_name_mm)) {
      return { ok: false, error: 'Student name does not match your verified record' };
    }
    if (personal.student_nrc && !nrcMatches(personal.student_nrc, stu.student_nrc)) {
      return { ok: false, error: 'Student NRC does not match your verified record' };
    }

    personal.student_name_mm = stu.student_name_mm;
    personal.student_nrc = stu.student_nrc;
    return { ok: true };
  }

  return { ok: false, error: 'Unsupported draft kind' };
}

function validatePersonal(p) {
  const errors = {};
  const req = (k) => { if (!p[k] || !String(p[k]).trim()) errors[k] = 'required'; };

  ['seat_no', 'entry_year', 'student_email', 'student_name_mm', 'student_name_en',
   'student_race', 'student_religion', 'student_nrc', 'student_dob', 'student_birthplace',
   'state_region', 'township', 'student_phone', 'student_address'].forEach(req);

  for (const prefix of ['father', 'mother']) {
    const deceased = p[`${prefix}_deceased`] === '1' || p[`${prefix}_deceased_year`];
    if (deceased) continue;
    for (const f of ['name_mm', 'name_en', 'race', 'religion', 'nrc', 'phone', 'info', 'address']) {
      const key = `${prefix}_${f}`;
      if (!p[key] || !String(p[key]).trim()) errors[key] = 'required';
    }
  }

  if (p.student_name_mm && !MYANMAR_RE.test(p.student_name_mm)) errors.student_name_mm = 'myanmar_only';
  if (p.student_name_en && !ENGLISH_RE.test(p.student_name_en)) errors.student_name_en = 'english_only';
  if (p.student_phone && !PHONE_RE.test(p.student_phone)) errors.student_phone = 'invalid_phone';
  if (p.student_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.student_email)) errors.student_email = 'invalid_email';
  if (p.student_dob) {
    const d = new Date(p.student_dob);
    if (isNaN(d) || d > new Date()) errors.student_dob = 'invalid_date';
  }
  return errors;
}

function validatePreferencesList(prefs) {
  const errors = {};
  if (!Array.isArray(prefs) || prefs.length !== 5) {
    return { preferences: 'invalid' };
  }
  prefs.forEach((p, i) => {
    if (!MAJORS.includes(String(p || '').toUpperCase())) errors[`preference${i + 1}`] = 'invalid';
  });
  if (new Set(prefs.map(p => String(p || '').toUpperCase())).size !== 5) {
    errors.preferences = 'duplicates';
  }
  return errors;
}

function sanitizeDraftDataForClient(data = {}) {
  const out = { step: data.step || 'personal' };
  if (data.pre_approved) {
    const pa = data.pre_approved;
    out.pre_approved = {
      sequence_no: pa.sequence_no,
      seat_no: pa.seat_no,
      student_name_mm: pa.student_name_mm,
      nrc: pa.nrc,
      dob: pa.dob,
    };
  }
  if (data.student) {
    const st = data.student;
    out.student = {
      student_name_mm: st.student_name_mm,
      student_name_en: st.student_name_en,
      seat_no: st.seat_no,
      student_nrc: st.student_nrc,
      photo_url: st.photo_url,
      year: st.year,
      academic_year: st.academic_year,
    };
  }
  if (data.new_data) out.new_data = data.new_data;
  if (data.personal) out.personal = data.personal;
  if (data.preferences) out.preferences = data.preferences;
  if (data.accommodation) out.accommodation = data.accommodation;
  if (data.payment_choice) out.payment_choice = data.payment_choice;
  return out;
}

// ---------- verification ----------

// New students: verify against pre-approved list
router.post('/verify-new', requireEnrollmentOpen, verifyLimiter, validateBody(verifyNewSchema), asyncHandler(async (req, res) => {
  const { sequence_no, seat_no, student_name_mm, nrc, dob } = req.body;
  const normalizedSeq = myanmarDigitsToAscii(normalize(sequence_no));

  const { rows } = await query(
    `SELECT id, sequence_no, seat_no, student_name_mm, nrc, is_applying, to_char(dob, 'YYYY-MM-DD') AS dob_text
     FROM pre_approved_students
     WHERE regexp_replace(translate(sequence_no, '၀၁၂၃၄၅၆၇၈၉', '0123456789'), '\\s+', '', 'g') = $1`,
    [normalizedSeq]
  );
  const pre = rows[0];
  if (!pre) return fail(res, 'Verification failed. Please check your details.', 403);

  const checks = [
    normalize(pre.seat_no) === normalize(seat_no),
    normalize(pre.student_name_mm) === normalize(student_name_mm),
    nrcMatches(nrc, pre.nrc),
    pre.dob_text === dob,
  ];
  if (!checks.every(Boolean)) {
    return fail(res, 'Verification failed. Details do not match our records.', 403);
  }

  if (pre.is_applying) {
    return fail(res, 'An application has already been submitted for this record.', 409);
  }

  const { rows: existing } = await query(
    `SELECT 1 FROM students
     WHERE regexp_replace(COALESCE(student_nrc, ''), '\\s+', '', 'g') = regexp_replace($1, '\\s+', '', 'g')
        OR regexp_replace(seat_no, '\\s+', '', 'g') = regexp_replace($2, '\\s+', '', 'g')
     LIMIT 1`,
    [pre.nrc, pre.seat_no]
  );
  if (existing.length) {
    return fail(res, 'A registration with this seat number or NRC already exists.', 409);
  }

  const preApproved = {
    id: pre.id,
    sequence_no: pre.sequence_no,
    seat_no: pre.seat_no,
    student_name_mm: pre.student_name_mm,
    nrc: pre.nrc,
    dob: pre.dob_text,
  };

  const { rows: draft } = await query(
    `INSERT INTO registration_drafts (kind, data, expires_at)
     VALUES ('new', $1, now() + ($2::int * INTERVAL '1 hour'))
     RETURNING id`,
    [JSON.stringify({ pre_approved: preApproved }), config.draftTtlHours]
  );
  setDraftCookie(res, draft[0].id);
  ok(res, { draftId: draft[0].id });
}));

// Returning students step 1: verify identity (+ DOB) and send 6-digit email OTP
router.post(
  '/verify-returning',
  requireEnrollmentOpen,
  verifyLimiter,
  perStudentVerifyLimiter,
  validateBody(verifyReturningSchema),
  asyncHandler(async (req, res) => {
    const { student_name_mm, previous_seat_no, current_seat_no, student_nrc, student_dob, academic_year, major } = req.body;

    const { rows } = await query(
      `SELECT student_id, student_name_mm, student_name_en, student_email,
              to_char(student_dob, 'YYYY-MM-DD') AS dob_text
       FROM students
       WHERE lower(regexp_replace(student_name_mm, '\\s+', '', 'g')) = lower(regexp_replace($1, '\\s+', '', 'g'))
         AND regexp_replace(seat_no, '\\s+', '', 'g') = regexp_replace($2, '\\s+', '', 'g')
         AND regexp_replace(COALESCE(student_nrc, ''), '\\s+', '', 'g') = regexp_replace($3, '\\s+', '', 'g')`,
      [student_name_mm, previous_seat_no, student_nrc]
    );
    const student = rows[0];
    if (!student || student.dob_text !== student_dob) {
      return fail(res, 'Verification failed. Details do not match our records.', 403);
    }
    if (!student.student_email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.student_email)) {
      return fail(res, 'No verified email address is on file for this student record. Please contact Student Affairs.', 403);
    }

    // Invalidate prior unconsumed OTPs for this student
    await query(
      'UPDATE returning_verification_otps SET consumed_at = now() WHERE student_id = $1 AND consumed_at IS NULL',
      [student.student_id]
    );

    const otpCode = String(crypto.randomInt(100000, 1000000));
    const codeHash = await bcrypt.hash(otpCode, 10);
    const { rows: challengeRows } = await query(
      `INSERT INTO returning_verification_otps (student_id, code_hash, payload, expires_at)
       VALUES ($1, $2, $3, now() + INTERVAL '10 minutes')
       RETURNING id`,
      [student.student_id, codeHash, JSON.stringify({ academic_year, major, current_seat_no })]
    );

    await sendVerificationOtpEmail(
      student.student_name_en || student.student_name_mm,
      student.student_email,
      otpCode
    );

    ok(res, {
      otpRequired: true,
      challengeId: challengeRows[0].id,
      maskedEmail: maskEmail(student.student_email),
    });
  })
);

// Returning students step 2: confirm 6-digit email OTP and issue cookie-bound draft
router.post(
  '/verify-returning/confirm',
  requireEnrollmentOpen,
  verifyLimiter,
  perStudentVerifyLimiter,
  asyncHandler(async (req, res) => {
    const { challengeId, otp } = req.body || {};
    if (!isUuid(challengeId)) {
      return fail(res, 'Invalid verification challenge', 400);
    }
    if (typeof otp !== 'string') {
      return fail(res, 'Please enter a valid 6-digit verification code', 422);
    }
    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      return fail(res, 'Please enter a valid 6-digit verification code', 422);
    }

    const { rows } = await query(
      `SELECT * FROM returning_verification_otps
       WHERE id = $1 AND consumed_at IS NULL AND expires_at > now()`,
      [challengeId]
    );
    const challenge = rows[0];
    if (!challenge || challenge.attempts >= 5) {
      return fail(res, 'Verification code has expired or exceeded maximum attempts. Please start again.', 403);
    }

    const matches = await bcrypt.compare(cleanOtp, challenge.code_hash);
    if (!matches) {
      await query('UPDATE returning_verification_otps SET attempts = attempts + 1 WHERE id = $1', [challenge.id]);
      return fail(res, 'Invalid verification code', 403);
    }

    const consumed = await query(
      'UPDATE returning_verification_otps SET consumed_at = now() WHERE id = $1 AND consumed_at IS NULL RETURNING id',
      [challenge.id]
    );
    if (!consumed.rows.length) {
      return fail(res, 'Verification code has already been used', 403);
    }

    // Load minimal fields required by the returning wizard
    const { rows: studentRows } = await query(
      `SELECT student_id, student_name_mm, student_name_en, seat_no, student_nrc, year, academic_year, photo_url
       FROM students WHERE student_id = $1`,
      [challenge.student_id]
    );
    const student = studentRows[0];
    if (!student) return fail(res, 'Student record not found', 404);

    const nd = challenge.payload || {};
    const { rows: draft } = await query(
      `INSERT INTO registration_drafts (kind, data, expires_at)
       VALUES ('returning', $1, now() + ($2::int * INTERVAL '1 hour'))
       RETURNING id`,
      [JSON.stringify({
        student_id: student.student_id,
        new_data: {
          academic_year: nd.academic_year,
          major: nd.major,
          current_seat_no: nd.current_seat_no,
        },
        student,
      }), config.draftTtlHours]
    );
    setDraftCookie(res, draft[0].id);
    ok(res, { draftId: draft[0].id });
  })
);

// ---------- draft state ----------

router.use('/draft/:id', draftLimiter);

router.get('/draft/:id', requireActiveDraft, asyncHandler(async (req, res) => {
  const draft = req.draft;
  const data = sanitizeDraftDataForClient(draft.data || {});
  ok(res, {
    kind: draft.kind,
    step: data.step,
    data,
    files: Object.fromEntries(Object.entries(draft.files || {}).map(([k, v]) => [k, v])),
  });
}));

// ---------- step 2: personal info ----------
router.post(
  '/draft/:id/personal',
  draftUploadLimiter,
  requireActiveDraft,
  checkUploadQuota,
  photoUpload.single('photo'),
  validatePhotoFiles,
  asyncHandler(async (req, res) => {
    const draft = req.draft;
    const body = pickPersonalFields(req.body);
    const removePhoto = req.body?.remove_photo === '1';

    const idCheck = verifyAndCanonicalizeIdentity(draft, body);
    if (!idCheck.ok) {
      await cleanupUploadedFiles(req);
      return fail(res, idCheck.error, 403);
    }

    // Canonical contract: year = study level ('First Year'..'Final Year'), academic_year = session ('YYYY-YYYY')
    const studyLevel = draft.kind === 'new'
      ? 'First Year'
      : (draft.data?.new_data?.academic_year || body.year || 'Second Year');
    const session = SESSION_RE.test(body.academic_year || '')
      ? body.academic_year
      : (SESSION_RE.test(body.year || '') ? body.year : currentAcademicSession());

    body.year = studyLevel;
    body.academic_year = session;

    const data = { ...(draft.data || {}), personal: body };
    const files = { ...(draft.files || {}) };
    const existingStudentPhoto = draft.data?.student?.photo_url;
    let fileToDelete = null;

    if (req.file) {
      if (files.photo && files.photo !== existingStudentPhoto) {
        fileToDelete = files.photo;
      }
      files.photo = publicPath(req.file, 'photos');
    }
    if (removePhoto) {
      if (files.photo && files.photo !== existingStudentPhoto) {
        fileToDelete = files.photo;
      }
      delete files.photo;
    }

    const errors = validatePersonal(body);
    if (!files.photo && draft.kind === 'new') errors.photo = 'required';
    if (Object.keys(errors).length) {
      await saveDraft(draft, data, files);
      if (fileToDelete) deleteUpload(fileToDelete);
      return fail(res, 'Validation failed', 422, { errors });
    }

    data.step = draft.kind === 'new' ? 'preferences' : 'accommodation';
    await saveDraft(draft, data, files);
    if (fileToDelete) deleteUpload(fileToDelete);
    ok(res, { step: data.step });
  })
);

// ---------- step 3: major preferences (new students only) ----------
router.post('/draft/:id/preferences', requireActiveDraft, asyncHandler(async (req, res) => {
  const draft = req.draft;
  if (draft.kind !== 'new') return fail(res, 'Not applicable', 400);

  const prefs = [1, 2, 3, 4, 5].map(i => String(req.body?.[`preference${i}`] || '').toUpperCase());
  const errors = validatePreferencesList(prefs);
  if (Object.keys(errors).length) return fail(res, 'Validation failed', 422, { errors });

  const data = { ...(draft.data || {}), preferences: prefs, step: 'accommodation' };
  await saveDraft(draft, data, draft.files || {});
  ok(res, { step: 'accommodation' });
}));

// ---------- step 4: accommodation ----------
router.post('/draft/:id/accommodation', requireActiveDraft, validateBody(accommodationSchema), asyncHandler(async (req, res) => {
  const draft = req.draft;
  const dormitory = req.body.dormitory === '1';

  const files = { ...(draft.files || {}) };
  let oldHostelPhoto = null;
  if (!dormitory && files.hostel_photo) {
    oldHostelPhoto = files.hostel_photo;
    delete files.hostel_photo;
  }

  const data = {
    ...(draft.data || {}),
    accommodation: { dormitory },
    step: dormitory ? 'hostel' : 'documents',
  };
  await saveDraft(draft, data, files);
  if (oldHostelPhoto) deleteUpload(oldHostelPhoto);
  ok(res, { step: data.step });
}));

// ---------- step 5: hostel photo (only if dormitory = yes) ----------
router.post(
  '/draft/:id/hostel-photo',
  draftUploadLimiter,
  requireActiveDraft,
  requireHostelEligible,
  checkUploadQuota,
  photoUpload.single('student_photo'),
  validatePhotoFiles,
  asyncHandler(async (req, res) => {
    const draft = req.draft;
    if (!req.file) return fail(res, 'Photo is required', 422);

    const oldHostelPhoto = draft.files?.hostel_photo;
    const files = { ...(draft.files || {}), hostel_photo: publicPath(req.file, 'photos') };
    const data = { ...(draft.data || {}), step: 'documents' };
    await saveDraft(draft, data, files);
    if (oldHostelPhoto) deleteUpload(oldHostelPhoto);
    ok(res, { step: 'documents' });
  })
);

// ---------- step 6: documents (11 files) ----------
router.post(
  '/draft/:id/documents',
  draftUploadLimiter,
  requireActiveDraft,
  checkUploadQuota,
  documentUpload.fields(DOCUMENT_FIELDS.map(f => ({ name: f, maxCount: 1 }))),
  validateDocumentFiles,
  asyncHandler(async (req, res) => {
    const draft = req.draft;

    const files = { ...(draft.files || {}) };
    const replacedFiles = [];
    const errors = {};
    for (const field of DOCUMENT_FIELDS) {
      const f = req.files?.[field]?.[0];
      if (f) {
        if (files[field]) replacedFiles.push(files[field]);
        files[field] = publicPath(f, 'documents');
      } else if (!files[field]) {
        errors[field] = 'required';
      }
    }
    if (Object.keys(errors).length) {
      await saveDraft(draft, draft.data, files);
      for (const oldPath of replacedFiles) deleteUpload(oldPath);
      return fail(res, 'All 11 documents are required', 422, { errors });
    }

    const data = { ...(draft.data || {}), step: 'payment' };
    await saveDraft(draft, data, files);
    for (const oldPath of replacedFiles) deleteUpload(oldPath);
    ok(res, { step: 'payment' });
  })
);

// ---------- step 7: payment ----------
router.post(
  '/draft/:id/payment/receipt',
  draftUploadLimiter,
  requireActiveDraft,
  checkUploadQuota,
  receiptUpload.single('receipt'),
  validateReceiptFiles,
  asyncHandler(async (req, res) => {
    const draft = req.draft;
    if (!req.file) return fail(res, 'Receipt file is required', 422);

    const oldReceipt = draft.files?.payment_receipt;
    const files = { ...(draft.files || {}), payment_receipt: publicPath(req.file, 'receipts') };
    const data = { ...(draft.data || {}), payment_choice: 'submitted', step: 'review' };
    await saveDraft(draft, data, files);
    if (oldReceipt) deleteUpload(oldReceipt);
    ok(res, { step: 'review', payment_choice: 'submitted' });
  })
);

router.post('/draft/:id/payment-choice', requireActiveDraft, validateBody(paymentChoiceSchema), asyncHandler(async (req, res) => {
  const draft = req.draft;
  const rawChoice = req.body.choice;
  const normalizedChoice = rawChoice === 'paid' ? 'submitted' : rawChoice;

  if (normalizedChoice === 'submitted' && !draft.files?.payment_receipt) {
    return fail(res, 'Please upload your payment receipt first', 422);
  }
  const data = { ...(draft.data || {}), payment_choice: normalizedChoice, step: 'review' };
  await saveDraft(draft, data, draft.files || {});
  ok(res, { step: 'review', payment_choice: normalizedChoice });
}));

// ---------- final submit ----------
router.post('/draft/:id/submit', submitLimiter, requireEnrollmentOpen, requireActiveDraft, asyncHandler(async (req, res) => {
  const draftId = req.draft.id;

  try {
    const result = await withTransaction(async (client) => {
      // Lock the draft row to prevent concurrent double-submits
      const lockRes = await client.query(
        "SELECT * FROM registration_drafts WHERE id = $1 AND status = 'in_progress' AND expires_at > now() FOR UPDATE",
        [draftId]
      );
      const draft = lockRes.rows[0];
      if (!draft) return { error: { msg: 'Draft not found, expired, or already submitted', status: 404 } };

      const data = draft.data || {};
      const files = draft.files || {};
      const p = { ...(data.personal || {}) };

      const idCheck = verifyAndCanonicalizeIdentity(draft, p);
      if (!idCheck.ok) return { error: { msg: idCheck.error, status: 403 } };

      const personalErrors = validatePersonal(p);
      if (!files.photo && draft.kind === 'new') personalErrors.photo = 'required';
      if (Object.keys(personalErrors).length) {
        return { error: { msg: 'Personal information is incomplete or invalid', status: 422, extra: { errors: personalErrors } } };
      }

      if (draft.kind === 'new') {
        const prefErrors = validatePreferencesList(data.preferences);
        if (Object.keys(prefErrors).length) {
          return { error: { msg: 'Major preferences are incomplete or invalid', status: 422, extra: { errors: prefErrors } } };
        }
      }

      if (data.accommodation?.dormitory === undefined) {
        return { error: { msg: 'Please select an accommodation option', status: 422 } };
      }
      if (data.accommodation.dormitory && !files.hostel_photo) {
        return { error: { msg: 'Hostel photo is required for dormitory applicants', status: 422 } };
      }

      for (const f of DOCUMENT_FIELDS) {
        if (!files[f]) return { error: { msg: `Missing document: ${f}`, status: 422 } };
      }

      if (!data.payment_choice) return { error: { msg: 'Please choose a payment option', status: 422 } };
      const isSubmittedReceipt = data.payment_choice === 'submitted' || data.payment_choice === 'paid';
      if (isSubmittedReceipt && !files.payment_receipt) {
        return { error: { msg: 'Payment receipt file is missing', status: 422 } };
      }

      const paymentStatus = isSubmittedReceipt ? 'submitted' : 'pending';
      const receiptPath = isSubmittedReceipt ? files.payment_receipt : null;
      const photoUrl = files.photo || null;
      const hostelPhotoUrl = data.accommodation.dormitory ? (files.hostel_photo || null) : null;

      const studyLevel = draft.kind === 'new'
        ? 'First Year'
        : (data.new_data?.academic_year || p.year || 'Second Year');
      const session = SESSION_RE.test(p.academic_year || '')
        ? p.academic_year
        : (SESSION_RE.test(p.year || '') ? p.year : currentAcademicSession());

      let studentId;
      if (draft.kind === 'new') {
        const pre = data.pre_approved;
        const canonicalNrc = pre.nrc === NRC_PENDING ? p.student_nrc : pre.nrc;
        const canonicalDob = String(pre.dob || '').slice(0, 10);
        const prefs = data.preferences || [];

        const ins = await client.query(
          `INSERT INTO students (
             year, academic_year, seat_no, entry_year, student_email, dormitory_preference,
             preferences, selected_major, student_name_mm, student_name_en, student_race,
             student_religion, student_nrc, student_dob, student_birthplace, state_region,
             township, student_phone, student_address, photo_url, hostel_photo_url,
             status, payment_status, payment_receipt_path,
             doc_recommendation, doc_medical, doc_certificate, doc_grades, doc_household,
             doc_student_nrc_front, doc_student_nrc_back, doc_father_nrc_front, doc_father_nrc_back,
             doc_mother_nrc_front, doc_mother_nrc_back
           ) VALUES (
             $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,
             $22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33,$34,$35
           ) RETURNING student_id`,
          [
            studyLevel, session, pre.seat_no, p.entry_year, p.student_email,
            data.accommodation.dormitory ? 1 : 0,
            JSON.stringify(prefs), prefs[0] || null,
            pre.student_name_mm, p.student_name_en, p.student_race, p.student_religion,
            canonicalNrc, canonicalDob, p.student_birthplace, p.state_region, p.township,
            p.student_phone, p.student_address, photoUrl, hostelPhotoUrl,
            'pending', paymentStatus, receiptPath,
            ...DOCUMENT_FIELDS.map(f => files[f]),
          ]
        );
        studentId = ins.rows[0].student_id;

        const parentCols = `(student_id, {P}name_mm, {P}name_en, {P}race, {P}religion, {P}nrc, {P}phone, {P}info, {P}deceased_year, {P}address)`;
        for (const prefix of ['father', 'mother']) {
          const deceased = p[`${prefix}_deceased`] === '1' || p[`${prefix}_deceased_year`];
          await client.query(
            `INSERT INTO ${prefix}s ${parentCols.replaceAll('{P}', `${prefix}_`)}
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
            [
              studentId,
              p[`${prefix}_name_mm`] || null, p[`${prefix}_name_en`] || null,
              p[`${prefix}_race`] || null, p[`${prefix}_religion`] || null,
              p[`${prefix}_nrc`] || null, p[`${prefix}_phone`] || null,
              p[`${prefix}_info`] || null,
              deceased ? parseInt(p[`${prefix}_deceased_year`], 10) || null : null,
              p[`${prefix}_address`] || null,
            ]
          );
        }

        for (let i = 0; i < prefs.length; i++) {
          await client.query(
            'INSERT INTO preferences (student_id, preference_order, major_code) VALUES ($1,$2,$3)',
            [studentId, i + 1, prefs[i]]
          );
        }

        if (pre.id) {
          await client.query('UPDATE pre_approved_students SET is_applying = TRUE WHERE id = $1', [pre.id]);
        } else if (pre.sequence_no) {
          await client.query('UPDATE pre_approved_students SET is_applying = TRUE WHERE sequence_no = $1', [pre.sequence_no]);
        }
      } else {
        // Returning student — update existing record
        const nd = data.new_data || {};
        const upd = await client.query(
          `UPDATE students SET
             seat_no = $2, year = $3, academic_year = $4, selected_major = $5,
             student_email = COALESCE($6, student_email),
             student_name_en = COALESCE($7, student_name_en),
             student_phone = COALESCE($8, student_phone),
             student_address = COALESCE($9, student_address),
             student_birthplace = COALESCE($10, student_birthplace),
             state_region = COALESCE($11, state_region),
             township = COALESCE($12, township),
             dormitory_preference = $13,
             photo_url = COALESCE($14, photo_url),
             hostel_photo_url = $15,
             status = 'pending', payment_status = $16, payment_receipt_path = $17,
             doc_recommendation=$18, doc_medical=$19, doc_certificate=$20, doc_grades=$21, doc_household=$22,
             doc_student_nrc_front=$23, doc_student_nrc_back=$24, doc_father_nrc_front=$25,
             doc_father_nrc_back=$26, doc_mother_nrc_front=$27, doc_mother_nrc_back=$28
           WHERE student_id = $1 RETURNING student_id`,
          [
            data.student_id, nd.current_seat_no, studyLevel, session, nd.major,
            p.student_email || null, p.student_name_en || null, p.student_phone || null,
            p.student_address || null, p.student_birthplace || null, p.state_region || null,
            p.township || null, data.accommodation.dormitory ? 1 : 0,
            photoUrl, hostelPhotoUrl, paymentStatus, receiptPath,
            ...DOCUMENT_FIELDS.map(f => files[f]),
          ]
        );
        if (!upd.rows.length) return { error: { msg: 'Student record not found', status: 404 } };
        studentId = data.student_id;
      }

      // Immediately scrub PII from the submitted draft row
      await client.query(
        `UPDATE registration_drafts
         SET status = 'submitted', student_id = $2, data = '{}'::jsonb, files = '{}'::jsonb, updated_at = now()
         WHERE id = $1`,
        [draft.id, studentId]
      );

      return { studentId, kind: draft.kind };
    });

    if (result.error) {
      return fail(res, result.error.msg, result.error.status, result.error.extra || {});
    }

    clearDraftCookie(res);
    ok(res, { student_id: result.studentId, message: 'Registration submitted successfully' });
  } catch (err) {
    if (err.code === '23505') {
      return fail(res, 'A registration with this seat number or NRC already exists', 409);
    }
    throw err;
  }
}));

export default router;
