// Shared constants & helpers mirroring the legacy PHP app

export const MAJORS = ['IST', 'CE', 'ECE', 'PRE', 'AME'];
export const MAJOR_LABELS = {
  IST: 'Information Science & Technology',
  CE: 'Computer Engineering',
  ECE: 'Electronic Engineering',
  PRE: 'Precision Engineering',
  AME: 'Advanced Materials Engineering',
};

export const ACADEMIC_YEARS = ['First Year', 'Second Year', 'Third Year', 'Fourth Year', 'Fifth Year', 'Final Year'];

export const PAYMENT_STATUSES = ['pending', 'submitted', 'paid', 'rejected'];

export const RACES = ['Bamar', 'Kayin', 'Kayah', 'Chin', 'Mon', 'Rakhine', 'Shan', 'Pa-O', 'Wa', 'Palaung', 'Rohingya', 'Lahu', 'Lisu', 'Akha', 'Danu', 'Kachin', 'Other'];

export const RELIGIONS = ['Buddhist', 'Christian', 'Islam', 'Hindu', 'Other'];

export function currentAcademicSession(now = new Date()) {
  const y = now.getFullYear();
  return now.getMonth() + 1 >= 6 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
}

// Myanmar states & regions (used by the birthplace dropdowns)
export const STATE_REGIONS = [
  'Yangon Region', 'Mandalay Region', 'Bago Region', 'Ayeyarwady Region', 'Magway Region',
  'Sagaing Region', 'Tanintharyi Region', 'Mon State', 'Kayin State', 'Kayah State',
  'Shan State', 'Rakhine State', 'Chin State', 'Kachin State', 'Nay Pyi Taw',
];

// NRC "pending application" sentinel used by pre-approved list
export const NRC_PENDING = 'လျှောက်ထားဆဲ';

export const DOCUMENT_FIELDS = [
  'doc_recommendation', 'doc_medical', 'doc_certificate', 'doc_grades', 'doc_household',
  'doc_student_nrc_front', 'doc_student_nrc_back',
  'doc_father_nrc_front', 'doc_father_nrc_back',
  'doc_mother_nrc_front', 'doc_mother_nrc_back',
];

export function ok(res, data = {}, status = 200) {
  return res.status(status).json({ success: true, ...data });
}

export function fail(res, message, status = 400, extra = {}) {
  return res.status(status).json({ success: false, error: message, ...extra });
}

export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

// Space-insensitive comparison used for seat_no / names in verification
export function normalize(s) {
  return String(s ?? '').replace(/\s+/g, '').trim();
}

const MYANMAR_DIGITS = '၀၁၂၃၄၅၆၇၈၉';
export function myanmarDigitsToAscii(s) {
  return String(s ?? '').replace(/[၀-၉]/g, ch => String(MYANMAR_DIGITS.indexOf(ch)));
}

export function nrcMatches(input, stored) {
  if (normalize(input) === normalize(stored)) return true;
  // The "application pending" sentinel must match exactly
  return input === NRC_PENDING && stored === NRC_PENDING;
}

const POS_INT_RE = /^[1-9]\d*$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parsePositiveInt(val) {
  const s = String(val ?? '').trim();
  if (!POS_INT_RE.test(s)) return null;
  const n = Number(s);
  return Number.isSafeInteger(n) && n > 0 && n <= 2147483647 ? n : null;
}

export function parseBoundedInt(val, defaultVal, min, max) {
  const n = parseInt(String(val ?? ''), 10);
  if (!Number.isFinite(n)) return defaultVal;
  return Math.min(Math.max(n, min), max);
}

export function isValidUuid(val) {
  return UUID_RE.test(String(val ?? '').trim());
}

export function parsePositiveIntArray(val, maxItems = 200) {
  if (!Array.isArray(val) || val.length === 0 || val.length > maxItems) return null;
  const parsed = [];
  for (const item of val) {
    if (typeof item !== 'number' && typeof item !== 'string') return null;
    const id = parsePositiveInt(item);
    if (!id) return null;
    parsed.push(id);
  }
  return [...new Set(parsed)];
}
