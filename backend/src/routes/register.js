import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { query, withTransaction } from '../db.js';
import {
  ok, fail, asyncHandler, normalize, myanmarDigitsToAscii, nrcMatches,
  MAJORS, DOCUMENT_FIELDS, currentAcademicSession,
} from '../utils/helpers.js';
import {
  isUuid, validateBody, pickPersonalFields,
  verifyNewSchema, verifyReturningSchema,
  accommodationSchema, paymentChoiceSchema,
} from '../utils/validate.js';
import {
  photoUpload, documentUpload, receiptUpload,
  publicPath, verifyUploadedFiles, cleanupUploadedFiles, deleteUpload,
  IMAGE_MIMES, DOC_MIMES, RECEIPT_MIMES,
} from '../middleware/upload.js';
import { setDraftCookie } from '../middleware/auth.js';

const router = Router();

const verifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many attempts. Please try again later.' },
});

const draftReadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests. Please try again later.' },
});

const uploadStepLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many upload requests. Please try again later.' },
});

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many submission attempts. Please try again later.' },
});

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

const requireValidDraft = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  if (!isUuid(id)) return fail(res, 'Invalid draft ID', 400);
  const { rows } = await query(
    "SELECT * FROM registration_drafts WHERE id = $1 AND status = 'in_progress' AND expires_at > now()",
    [id]
  );
  if (!rows.length) return fail(res, 'Draft not found or expired', 404);
  req.draft = rows[0];
  next();
});

async function saveDraft(draft, data, files) {
  await query(
    'UPDATE registration_drafts SET data = $2, files = $3, updated_at = now() WHERE id = $1',
    [draft.id, JSON.stringify(data), JSON.stringify(files)]
  );
}

const MYANMAR_RE = /^[\u1000-\u109F\u1040-\u104F\s.,()'-]+$/u;
const ENGLISH_RE = /^[A-Za-z\s.,'()-]+$/;
const PHONE_RE = /^09\d{7,9}$/;
const SESSION_RE = /^\d{4}-\d{4}$/;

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
      student_email: st.student_email,
      student_dob: st.student_dob,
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
    "INSERT INTO registration_drafts (kind, data) VALUES ('new', $1) RETURNING id",
    [JSON.stringify({ pre_approved: preApproved })]
  );
  setDraftCookie(res, draft[0].id);
  ok(res, { draftId: draft[0].id });
}));

// Returning students: verify against existing record
router.post('/verify-returning', requireEnrollmentOpen, verifyLimiter, validateBody(verifyReturningSchema), asyncHandler(async (req, res) => {
  const { student_name_mm, previous_seat_no, current_seat_no, student_nrc, academic_year, major } = req.body;

  const { rows } = await query(
    `SELECT student_id, student_name_mm, seat_no, student_nrc, student_email,
            to_char(student_dob, 'YYYY-MM-DD') AS student_dob,
            student_name_en, photo_url, year, academic_year
     FROM students
     WHERE lower(regexp_replace(student_name_mm, '\\s+', '', 'g')) = lower(regexp_replace($1, '\\s+', '', 'g'))
       AND regexp_replace(seat_no, '\\s+', '', 'g') = regexp_replace($2, '\\s+', '', 'g')
       AND regexp_replace(COALESCE(student_nrc, ''), '\\s+', '', 'g') = regexp_replace($3, '\\s+', '', 'g')`,
    [student_name_mm, previous_seat_no, student_nrc]
  );
  const student = rows[0];
  if (!student) return fail(res, 'Verification failed. Student not found.', 403);

  const { rows: draft } = await query(
    "INSERT INTO registration_drafts (kind, data) VALUES ('returning', $1) RETURNING id",
    [JSON.stringify({
      student_id: student.student_id,
      new_data: { academic_year, major, current_seat_no },
      student,
    })]
  );
  setDraftCookie(res, draft[0].id);
  ok(res, { draftId: draft[0].id });
}));

// ---------- draft state ----------

router.get('/draft/:id', draftReadLimiter, requireValidDraft, asyncHandler(async (req, res) => {
  const draft = req.draft;
  setDraftCookie(res, draft.id);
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
  uploadStepLimiter,
  requireValidDraft,
  photoUpload.single('photo'),
  verifyUploadedFiles(IMAGE_MIMES),
  asyncHandler(async (req, res) => {
    const draft = req.draft;
    const body = pickPersonalFields(req.body);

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

    if (req.file) {
      const oldPhoto = files.photo;
      files.photo = publicPath(req.file, 'photos');
      if (oldPhoto && oldPhoto !== files.photo) deleteUpload(oldPhoto);
    }
    if (req.body?.remove_photo === '1') {
      if (files.photo) deleteUpload(files.photo);
      delete files.photo;
    }

    const errors = validatePersonal(body);
    if (!files.photo && draft.kind === 'new') errors.photo = 'required';
    if (Object.keys(errors).length) {
      await saveDraft(draft, data, files);
      return fail(res, 'Validation failed', 422, { errors });
    }

    data.step = draft.kind === 'new' ? 'preferences' : 'accommodation';
    await saveDraft(draft, data, files);
    ok(res, { step: data.step });
  })
);

// ---------- step 3: major preferences (new students only) ----------
router.post('/draft/:id/preferences', requireValidDraft, asyncHandler(async (req, res) => {
  const draft = req.draft;
  if (draft.kind !== 'new') return fail(res, 'Not applicable', 400);

  const prefs = [1, 2, 3, 4, 5].map(i => String(req.body?.[`preference${i}`] || '').trim().toUpperCase());
  const errors = validatePreferencesList(prefs);
  if (Object.keys(errors).length) return fail(res, 'Validation failed', 422, { errors });

  const data = { ...(draft.data || {}), preferences: prefs, step: 'accommodation' };
  await saveDraft(draft, data, draft.files || {});
  ok(res, { step: 'accommodation' });
}));

// ---------- step 4: accommodation ----------
router.post('/draft/:id/accommodation', requireValidDraft, validateBody(accommodationSchema), asyncHandler(async (req, res) => {
  const draft = req.draft;
  const dormitory = req.body.dormitory === '1';

  const data = {
    ...(draft.data || {}),
    accommodation: { dormitory },
    step: dormitory ? 'hostel' : 'documents',
  };
  await saveDraft(draft, data, draft.files || {});
  ok(res, { step: data.step });
}));

// ---------- step 5: hostel photo (only if dormitory = yes) ----------
function requireDormitorySelected(req, res, next) {
  if (req.draft?.data?.accommodation?.dormitory !== true) {
    return fail(res, 'Hostel photo not required', 400);
  }
  next();
}

router.post(
  '/draft/:id/hostel-photo',
  uploadStepLimiter,
  requireValidDraft,
  requireDormitorySelected,
  photoUpload.single('student_photo'),
  verifyUploadedFiles(IMAGE_MIMES),
  asyncHandler(async (req, res) => {
    const draft = req.draft;
    if (!req.file) return fail(res, 'Photo is required', 422);

    const oldHostel = draft.files?.hostel_photo;
    const files = { ...(draft.files || {}), hostel_photo: publicPath(req.file, 'photos') };
    if (oldHostel && oldHostel !== files.hostel_photo) deleteUpload(oldHostel);

    const data = { ...(draft.data || {}), step: 'documents' };
    await saveDraft(draft, data, files);
    ok(res, { step: 'documents' });
  })
);

// ---------- step 6: documents (11 files) ----------
router.post(
  '/draft/:id/documents',
  uploadStepLimiter,
  requireValidDraft,
  documentUpload.fields(DOCUMENT_FIELDS.map(f => ({ name: f, maxCount: 1 }))),
  verifyUploadedFiles(DOC_MIMES),
  asyncHandler(async (req, res) => {
    const draft = req.draft;
    const files = { ...(draft.files || {}) };
    const errors = {};
    for (const field of DOCUMENT_FIELDS) {
      const f = req.files?.[field]?.[0];
      if (f) {
        const oldDoc = files[field];
        files[field] = publicPath(f, 'documents');
        if (oldDoc && oldDoc !== files[field]) deleteUpload(oldDoc);
      } else if (!files[field]) {
        errors[field] = 'required';
      }
    }
    if (Object.keys(errors).length) {
      await saveDraft(draft, draft.data, files);
      return fail(res, 'All 11 documents are required', 422, { errors });
    }

    const data = { ...(draft.data || {}), step: 'payment' };
    await saveDraft(draft, data, files);
    ok(res, { step: 'payment' });
  })
);

// ---------- step 7: payment ----------
router.post(
  '/draft/:id/payment/receipt',
  uploadStepLimiter,
  requireValidDraft,
  receiptUpload.single('receipt'),
  verifyUploadedFiles(RECEIPT_MIMES),
  asyncHandler(async (req, res) => {
    const draft = req.draft;
    if (!req.file) return fail(res, 'Receipt file is required', 422);

    const oldReceipt = draft.files?.payment_receipt;
    const files = { ...(draft.files || {}), payment_receipt: publicPath(req.file, 'receipts') };
    if (oldReceipt && oldReceipt !== files.payment_receipt) deleteUpload(oldReceipt);

    // Receipt upload sets 'submitted' (promoted to 'paid' when admin approves)
    const data = { ...(draft.data || {}), payment_choice: 'submitted', step: 'review' };
    await saveDraft(draft, data, files);
    ok(res, { step: 'review', payment_choice: 'submitted' });
  })
);

router.post('/draft/:id/payment-choice', requireValidDraft, validateBody(paymentChoiceSchema), asyncHandler(async (req, res) => {
  const draft = req.draft;
  const rawChoice = req.body.choice;
  const choice = rawChoice === 'paid' ? 'submitted' : rawChoice;

  if (choice === 'submitted' && !draft.files?.payment_receipt) {
    return fail(res, 'Please upload your payment receipt first', 422);
  }
  const data = { ...(draft.data || {}), payment_choice: choice, step: 'review' };
  await saveDraft(draft, data, draft.files || {});
  ok(res, { step: 'review', payment_choice: choice });
}));

// ---------- final submit ----------
router.post('/draft/:id/submit', requireEnrollmentOpen, submitLimiter, requireValidDraft, asyncHandler(async (req, res) => {
  const draft = req.draft;
  const data = draft.data || {};
  const files = draft.files || {};
  const p = data.personal || {};

  // Re-validate every wizard step on submit
  const personalErrors = validatePersonal(p);
  if (draft.kind === 'new' && !files.photo) personalErrors.photo = 'required';
  if (Object.keys(personalErrors).length) {
    return fail(res, 'Personal information is incomplete or invalid', 422, { errors: personalErrors });
  }

  if (draft.kind === 'new') {
    const prefErrors = validatePreferencesList(data.preferences);
    if (Object.keys(prefErrors).length) {
      return fail(res, 'Major preferences are incomplete or invalid', 422, { errors: prefErrors });
    }
  }

  if (typeof data.accommodation?.dormitory !== 'boolean') {
    return fail(res, 'Please select an accommodation option', 422);
  }
  if (data.accommodation.dormitory && !files.hostel_photo) {
    return fail(res, 'Hostel photo is required for dormitory applicants', 422);
  }

  for (const f of DOCUMENT_FIELDS) {
    if (!files[f]) return fail(res, `Missing document: ${f}`, 422);
  }

  if (!['submitted', 'paid', 'later'].includes(data.payment_choice)) {
    return fail(res, 'Please choose a payment option', 422);
  }
  const isReceiptSubmitted = data.payment_choice === 'submitted' || data.payment_choice === 'paid';
  if (isReceiptSubmitted && !files.payment_receipt) {
    return fail(res, 'Payment receipt is missing', 422);
  }

  const paymentStatus = isReceiptSubmitted ? 'submitted' : 'pending';
  const receiptPath = isReceiptSubmitted ? files.payment_receipt : null;
  const photoUrl = files.photo || null;
  const hostelPhotoUrl = data.accommodation.dormitory ? (files.hostel_photo || null) : null;

  // Canonical contract: year = study level, academic_year = session
  const studyLevel = draft.kind === 'new'
    ? 'First Year'
    : (data.new_data?.academic_year || p.year || 'Second Year');
  const session = SESSION_RE.test(p.academic_year || '')
    ? p.academic_year
    : currentAcademicSession();

  try {
    const result = await withTransaction(async (client) => {
      // Lock draft row inside transaction to prevent double-submit races
      const lock = await client.query(
        'SELECT status FROM registration_drafts WHERE id = $1 FOR UPDATE',
        [draft.id]
      );
      if (!lock.rows.length || lock.rows[0].status !== 'in_progress') {
        const err = new Error('Draft has already been submitted');
        err.statusCode = 409;
        throw err;
      }

      let studentId;
      if (draft.kind === 'new') {
        const prefs = data.preferences;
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
            studyLevel, session, p.seat_no, p.entry_year, p.student_email,
            data.accommodation.dormitory ? 1 : 0,
            JSON.stringify(prefs), prefs[0] || null,
            p.student_name_mm, p.student_name_en, p.student_race, p.student_religion,
            p.student_nrc, p.student_dob, p.student_birthplace, p.state_region, p.township,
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

        if (data.pre_approved?.id) {
          await client.query(
            'UPDATE pre_approved_students SET is_applying = TRUE WHERE id = $1',
            [data.pre_approved.id]
          );
        } else if (data.pre_approved?.sequence_no) {
          await client.query(
            'UPDATE pre_approved_students SET is_applying = TRUE WHERE sequence_no = $1',
            [data.pre_approved.sequence_no]
          );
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
        if (!upd.rows.length) {
          const err = new Error('Student record not found');
          err.statusCode = 404;
          throw err;
        }
        studentId = data.student_id;
      }

      // Atomic draft status update inside the same transaction
      await client.query(
        "UPDATE registration_drafts SET status = 'submitted', student_id = $2, updated_at = now() WHERE id = $1",
        [draft.id, studentId]
      );

      return { studentId };
    });

    ok(res, { student_id: result.studentId, message: 'Registration submitted successfully' });
  } catch (err) {
    if (err.statusCode === 409) return fail(res, err.message, 409);
    if (err.statusCode === 404) return fail(res, err.message, 404);
    if (err.code === '23505') {
      return fail(res, 'A registration with this seat number or NRC already exists', 409);
    }
    throw err;
  }
}));

export default router;
