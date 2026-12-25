// Shared types & constants for the admin panel (ported from Admin/*.php)

export interface ParentInfo {
  name_mm?: string | null;
  name_en?: string | null;
  nrc?: string | null;
  phone?: string | null;
  // PHP also had these parent fields; the new API may not return them all
  race?: string | null;
  religion?: string | null;
  info?: string | null;
  deceased_year?: number | string | null;
  address?: string | null;
}

export interface Student {
  student_id: number;
  year?: string | null;
  academic_year?: string | null;
  seat_no?: string | null;
  entry_year?: string | null;
  student_email?: string | null;
  dormitory_preference?: number | boolean | null;
  preferences?: unknown; // JSONB: object {"1":"IST"}, array of codes, or array of {preference_order, major_code}
  selected_major?: string | null;
  student_name_mm?: string | null;
  student_name_en?: string | null;
  student_race?: string | null;
  student_religion?: string | null;
  student_nrc?: string | null;
  student_dob?: string | null;
  student_birthplace?: string | null;
  state_region?: string | null;
  township?: string | null;
  student_phone?: string | null;
  student_address?: string | null;
  date?: string | null;
  photo_url?: string | null;
  hostel_photo_url?: string | null;
  status?: string | null;
  payment_status?: string | null;
  payment_receipt_path?: string | null;
  payment_receipt_path_url?: string | null;
  doc_recommendation?: string | null;
  doc_medical?: string | null;
  doc_certificate?: string | null;
  doc_grades?: string | null;
  doc_household?: string | null;
  doc_student_nrc_front?: string | null;
  doc_student_nrc_back?: string | null;
  doc_father_nrc_front?: string | null;
  doc_father_nrc_back?: string | null;
  doc_mother_nrc_front?: string | null;
  doc_mother_nrc_back?: string | null;
  updated_at?: string | null;
  father?: ParentInfo | null;
  mother?: ParentInfo | null;
  // flat parent fields may also appear depending on API shape
  father_name_mm?: string | null;
  father_name_en?: string | null;
  father_nrc?: string | null;
  father_phone?: string | null;
  mother_name_mm?: string | null;
  mother_name_en?: string | null;
  mother_nrc?: string | null;
  mother_phone?: string | null;
}

export interface AdminInfo {
  id: number;
  user: string;
  isSuperAdmin: boolean;
}

export interface ExamResult {
  id: number;
  year: string;
  semester: string;
  major: string;
  image_path: string;
  uploaded_at: string;
}

export interface PreApprovedStudent {
  id: number;
  sequence_no: string;
  seat_no: string;
  student_name_mm: string;
  nrc: string;
  dob: string;
  is_applying?: boolean;
}

export interface FeedbackItem {
  feedback_id: number;
  student_name?: string | null;
  student_email?: string | null;
  message: string;
  reply_message?: string | null;
  replied_at?: string | null;
  submitted_at?: string | null;
}

export interface Activity {
  id: number;
  image_url: string;
  title_en: string;
  title_my?: string | null;
  description_en?: string | null;
  description_my?: string | null;
  tag?: string | null;
  activity_date?: string | null;
  created_at?: string | null;
}

export interface AdminAccount {
  id: number;
  admin_user: string;
  username?: string;
  is_super_admin?: boolean | number;
  isSuperAdmin?: boolean;
  created_at?: string | null;
}

// ---------- Constants (from PHP pages) ----------

export const AVAILABLE_MAJORS: Record<string, string> = {
  IST: 'သတင်းအချက်အလက်သိပ္ပံနှင့် နည်းပညာအင်ဂျင်နီယာဘာသာရပ်(IST)',
  CE: 'ကွန်ပျူတာအင်ဂျင်နီယာ ဘာသာရပ်(CE)',
  EcE: 'အီလက်ထရောနစ် အင်ဂျင်နီယာ ဘာသာရပ်(EcE)',
  PrE: 'တိကျပစ္စည်းထုတ်လုပ်မှု အင်ဂျင်နီယာ ဘာသာရပ်(PrE)',
  AME: 'အဆင့်မြင့် ဒြပ်ပစ္စည်း အင်ဂျင်နီယာ ဘာသာရပ်(AME)',
};

// Major codes used by exam_results (backend stores uppercase)
export const RESULT_MAJORS: { value: string; label: string }[] = [
  { value: 'IST', label: 'IST' },
  { value: 'CE', label: 'CE' },
  { value: 'ECE', label: 'ECE' },
  { value: 'PRE', label: 'PRE' },
  { value: 'AME', label: 'AME' },
];
export const RESULT_YEAR_MAP: Record<string, string> = {
  '1': '1st Year', '2': '2nd Year', '3': '3rd Year',
  '4': '4th Year', '5': '5th Year', '6': 'Final Year',
};
export const RESULT_SEMESTER_MAP: Record<string, string> = {
  '1': '1st Semester', '2': '2nd Semester',
};

export const ACADEMIC_YEAR_OPTIONS = [
  'First Year', 'Second Year', 'Third Year', 'Fourth Year', 'Fifth Year', 'Final Year',
];
// Dashboard used a slightly different list (Sixth Year (Final))
export const DASHBOARD_YEAR_OPTIONS = [
  'First Year', 'Second Year', 'Third Year', 'Fourth Year', 'Fifth Year', 'Sixth Year',
];

export const PHOTO_PLACEHOLDER = 'https://placehold.co/120x120/EFEFEF/AAAAAA?text=Photo';
export const FILE_PLACEHOLDER = 'https://placehold.co/150x120/EFEFEF/AAAAAA?text=No+File';

export const DOCUMENT_LABELS: { label: string; key: keyof Student }[] = [
  { label: 'ရပ်ကွက်/ရဲစခန်း ထောက်ခံစာ', key: 'doc_recommendation' },
  { label: 'ဆေးထောက်ခံစာ', key: 'doc_medical' },
  { label: 'အောင်လက်မှတ်', key: 'doc_certificate' },
  { label: 'အမှတ်စာရင်း', key: 'doc_grades' },
  { label: 'အိမ်ထောင်စုဇယား', key: 'doc_household' },
  { label: 'ကျောင်းသား NRC (ရှေ့)', key: 'doc_student_nrc_front' },
  { label: 'ကျောင်းသား NRC (နောက်)', key: 'doc_student_nrc_back' },
  { label: 'အဖေ NRC (ရှေ့)', key: 'doc_father_nrc_front' },
  { label: 'အဖေ NRC (နောက်)', key: 'doc_father_nrc_back' },
  { label: 'အမေ NRC (ရှေ့)', key: 'doc_mother_nrc_front' },
  { label: 'အမေ NRC (နောက်)', key: 'doc_mother_nrc_back' },
];

export const ACTIVITY_TAGS = [
  { value: 'campus', label: 'Campus' },
  { value: 'community', label: 'Community' },
  { value: 'innovation', label: 'Innovation' },
  { value: 'events', label: 'Events' },
];

// ---------- Helpers ----------

export function formatDate(iso?: string | null): string {
  if (!iso) return 'N/A';
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    return d.toLocaleDateString('en-GB');
  } catch {
    return String(iso);
  }
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) +
      ', ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch {
    return String(iso);
  }
}

// Normalize preferences into an array of up to 5 major codes (indexes 0..4 => preference 1..5)
export function getPreferences(student: Student): string[] {
  let prefs: any = student?.preferences;
  if (typeof prefs === 'string') {
    try { prefs = JSON.parse(prefs); } catch { prefs = null; }
    // double-encoded JSON string case
    if (typeof prefs === 'string') {
      try { prefs = JSON.parse(prefs); } catch { /* ignore */ }
    }
  }
  const out: string[] = [];
  if (Array.isArray(prefs)) {
    if (prefs.length && typeof prefs[0] === 'object' && prefs[0] !== null) {
      // [{preference_order, major_code}]
      const sorted = [...prefs].sort((a, b) => (a.preference_order ?? 0) - (b.preference_order ?? 0));
      for (let i = 0; i < 5; i++) out.push(sorted[i]?.major_code ?? '');
    } else {
      // ['IST','CE',...]
      for (let i = 0; i < 5; i++) out.push(prefs[i] ?? '');
    }
  } else if (prefs && typeof prefs === 'object') {
    // {"1":"IST", ...} or {1: 'IST'}
    for (let i = 1; i <= 5; i++) out.push(prefs[String(i)] ?? prefs[i] ?? '');
  }
  return out;
}

export function hasMajorData(student: Student): boolean {
  const sm = (student.selected_major || '').trim();
  return !!sm || getPreferences(student).some(Boolean);
}

export function hasSpecificMajor(student: Student, majorCode: string): boolean {
  const code = majorCode.toUpperCase();
  const sm = (student.selected_major || '').toUpperCase();
  if (sm === code) return true;
  return getPreferences(student).some(p => (p || '').toUpperCase() === code);
}

// Major filter value -> match. 'unknown' handled by caller.
export function studentMajorLabel(code?: string | null): string {
  if (!code) return '';
  const up = code.toUpperCase();
  const map: Record<string, string> = {
    IST: 'IST', CE: 'CE', ECE: 'ECE', EcE: 'EcE', PRE: 'PRE', PrE: 'PrE', AME: 'AME',
  };
  return map[code] || map[up] || code;
}

export function getParent(student: Student, which: 'father' | 'mother'): ParentInfo {
  const nested = student[which];
  if (nested && typeof nested === 'object') return nested;
  const p: ParentInfo = {};
  for (const k of ['name_mm', 'name_en', 'nrc', 'phone', 'race', 'religion', 'info', 'deceased_year', 'address'] as const) {
    const flat = student[`${which}_${k}` as keyof Student];
    if (flat !== undefined && flat !== null) (p as any)[k] = flat;
  }
  return p;
}

export function paymentStatusLabel(status?: string | null): string {
  if (status === 'paid') return 'Paid (Verified)';
  if (status === 'submitted') return 'Receipt Submitted';
  if (status === 'rejected') return 'Rejected';
  if (status === 'later') return 'Will Pay on Arrival';
  return 'Pending / Pay on Arrival';
}

export function todayStr(d = new Date()): string {
  return d.toISOString().split('T')[0];
}
