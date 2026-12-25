import { type ChangeEvent, type FormEvent, createContext, useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { registerApi, ApiError, siteApi } from '../api/client';
import { DraftGate, personalOf, type Draft } from './DraftContext';
import WizardLayout, { stepIndex } from './WizardLayout';
import NrcInputGroup from './NrcInputGroup';
import { nrcTownships as formNrcTownships } from './data/formNrcTownships';
import { locationData } from './data/locationData';
import {
  MYANMAR_CHAR_RE, ENGLISH_CHAR_RE, NRC_PENDING,
} from './nrc';
import './register.css';

const TOWN = formNrcTownships as unknown as Record<string, readonly string[]>;
const LOCATION = locationData as Record<string, readonly string[]>;

const MAJOR_LABELS: Record<string, string> = {
  IST: 'Information Science Technology (IST)',
  CE: 'Computer Engineering (CE)',
  EcE: 'Electronics Engineering (EcE)',
  ECE: 'Electronics Engineering (EcE)',
  PrE: 'Precision Engineering (PrE)',
  PRE: 'Precision Engineering (PrE)',
  AME: 'Advanced Materials Engineering (AME)',
};

const FIELD_ERRORS: Record<string, Record<string, string>> = {
  photo: { required: 'ကျေးဇူးပြု၍ ဓာတ်ပုံထည့်သွင်းပါ။' },
  academic_year: { required: 'သင်တန်းနှစ်ထည့်သွင်းရန်လိုအပ်ပါသည်။' },
  seat_no: { required: 'ခုံအမှတ်ထည့်သွင်းရန်လိုအပ်ပါသည်။' },
  student_email: { required: 'emailထည့်ပေးပါရန်', invalid_email: 'E-mail ပုံစံ မမှန်ကန်ပါ။' },
  student_name_mm: { required: 'ကျောင်းသား/သူ၏ အမည် (မြန်မာ) ထည့်သွင်းရန်လိုအပ်ပါသည်။', myanmar_only: 'မြန်မာစာသာရိုက်ထည့်ပါ။' },
  student_name_en: { required: 'ကျောင်းသား/သူ၏ အမည် (အင်္ဂလိပ်) ထည့်သွင်းရန်လိုအပ်ပါသည်။', english_only: 'အင်္ဂလိပ်စာသာရိုက်ထည့်ပါ။' },
  student_race: { required: 'ကျောင်းသား/သူ၏ လူမျိုးထည့်သွင်းရန်လိုအပ်ပါသည်။' },
  student_religion: { required: 'ကိုးကွယ်သည့်ဘာသာထည့်သွင်းရန်လိုအပ်ပါသည်။' },
  student_nrc: { required: 'ကျောင်းသား/သူ၏ နိုင်ငံသားစိစစ်ရေးကတ်အမှတ် အပြည့်အစုံထည့်သွင်းရန်လိုအပ်ပါသည်။' },
  student_dob: { required: 'ကျောင်းသား/သူ၏ မွေးသက္ကရာဇ်ထည့်သွင်းရန်လိုအပ်ပါသည်။', invalid_date: 'မွေးသက္ကရာဇ် မမှန်ကန်ပါ။' },
  student_birthplace: { required: 'မွေးဖွားရာဇာတိထည့်သွင်းရန်လိုအပ်ပါသည်။' },
  student_phone: { required: 'ဖုန်းနံပါတ်ထည့်သွင်းရန်လိုအပ်ပါသည်။', invalid_phone: 'ဖုန်းနံပါတ်သည် 09 ဖြင့်စပြီး ၉-၁၁ လုံးဖြစ်ရပါမည်။' },
  student_address: { required: 'ဆက်သွယ်ရန်လိပ်စာထည့်သွင်းရန်လိုအပ်ပါသည်။' },
  date: { required: 'ရက်စွဲထည့်သွင်းရန်လိုအပ်ပါသည်။' },
  father_name_mm: { required: 'အဘ(အရင်း)၏ အမည် (မြန်မာ) ထည့်သွင်းရန်လိုအပ်ပါသည်။', myanmar_only: 'မြန်မာစာသာရိုက်ထည့်ပါ။' },
  father_name_en: { required: 'အဘ(အရင်း)၏ အမည် (အင်္ဂလိပ်) ထည့်သွင်းရန်လိုအပ်ပါသည်။', english_only: 'အင်္ဂလိပ်စာသာရိုက်ထည့်ပါ။' },
  father_religion: { required: 'အဘ(အရင်း)၏ ဘာသာထည့်သွင်းရန်လိုအပ်ပါသည်။' },
  father_race: { required: 'အဘ(အရင်း)၏ လူမျိုးထည့်သွင်းရန်လိုအပ်ပါသည်။' },
  father_info: { required: 'အဘ(အရင်း)၏ အလုပ်အကိုင်/ပညာအရည်အချင်း ထည့်သွင်းရန်လိုအပ်ပါသည်။' },
  father_nrc: { required: 'အဘ(အရင်း)၏ နိုင်ငံသားစိစစ်ရေးကတ်အမှတ် အပြည့်အစုံထည့်သွင်းရန်လိုအပ်ပါသည်။' },
  father_address: { required: 'အဘ(အရင်း)၏ ဆက်သွယ်ရန်လိပ်စာထည့်သွင်းရန်လိုအပ်ပါသည်။' },
  father_phone: { required: 'အဘ(အရင်း)၏ ဖုန်းနံပါတ်ထည့်သွင်းရန်လိုအပ်ပါသည်။' },
  mother_name_mm: { required: 'အမိ(အရင်း)၏ အမည် (မြန်မာ) ထည့်သွင်းရန်လိုအပ်ပါသည်။', myanmar_only: 'မြန်မာစာသာရိုက်ထည့်ပါ။' },
  mother_name_en: { required: 'အမိ(အရင်း)၏ အမည် (အင်္ဂလိပ်) ထည့်သွင်းရန်လိုအပ်ပါသည်။', english_only: 'အင်္ဂလိပ်စာသာရိုက်ထည့်ပါ။' },
  mother_religion: { required: 'အမိ(အရင်း)၏ ဘာသာထည့်သွင်းရန်လိုအပ်ပါသည်။' },
  mother_race: { required: 'အမိ(အရင်း)၏ လူမျိုးထည့်သွင်းရန်လိုအပ်ပါသည်။' },
  mother_info: { required: 'အမိ(အရင်း)၏ အလုပ်အကိုင်/ပညာအရည်အချင်း ထည့်သွင်းရန်လိုအပ်ပါသည်။' },
  mother_nrc: { required: 'အမိ(အရင်း)၏ နိုင်ငံသားစိစစ်ရေးကတ်အမှတ် အပြည့်အစုံထည့်သွင်းရန်လိုအပ်ပါသည်။' },
  mother_address: { required: 'အမိ(အရင်း)၏ ဆက်သွယ်ရန်လိပ်စာထည့်သွင်းရန်လိုအပ်ပါသည်။' },
  mother_phone: { required: 'အမိ(အရင်း)၏ ဖုန်းနံပါတ်ထည့်သွင်းရန်လိုအပ်ပါသည်။' },
};

function errText(field: string, code: string): string {
  return FIELD_ERRORS[field]?.[code] ?? FIELD_ERRORS[field]?.['required'] ?? code;
}

function todayDMY(): string {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
}

/** Academic year label like PHP: changes in June. */
function academicYearValue(): string {
  const now = new Date();
  const y = now.getFullYear();
  return now.getMonth() + 1 >= 6 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
}

interface FormState {
  year: string;
  academic_year: string;
  seat_no: string;
  entry_year: string;
  student_email: string;
  student_name_mm: string;
  student_name_en: string;
  student_race: string;
  student_religion: string;
  student_nrc: string;
  student_nrc_applying: boolean;
  student_dob: string;
  state_region: string;
  township: string;
  student_birthplace: string;
  student_phone: string;
  student_address: string;
  date: string;
  father_deceased_year: string;
  father_name_mm: string;
  father_name_en: string;
  father_race: string;
  father_religion: string;
  father_nrc: string;
  father_info: string;
  father_address: string;
  father_phone: string;
  mother_deceased_year: string;
  mother_name_mm: string;
  mother_name_en: string;
  mother_race: string;
  mother_religion: string;
  mother_nrc: string;
  mother_info: string;
  mother_address: string;
  mother_phone: string;
}

const EMPTY_FORM: FormState = {
  year: 'First Year',
  academic_year: academicYearValue(),
  seat_no: '', entry_year: '2025', student_email: '',
  student_name_mm: '', student_name_en: '', student_race: '', student_religion: '',
  student_nrc: '', student_nrc_applying: false, student_dob: '',
  state_region: '', township: '', student_birthplace: '',
  student_phone: '', student_address: '', date: todayDMY(),
  father_deceased_year: '', father_name_mm: '', father_name_en: '', father_race: '',
  father_religion: '', father_nrc: '', father_info: '', father_address: '', father_phone: '',
  mother_deceased_year: '', mother_name_mm: '', mother_name_en: '', mother_race: '',
  mother_religion: '', mother_nrc: '', mother_info: '', mother_address: '', mother_phone: '',
};

function buildInitialForm(draft: Draft): FormState {
  const f: FormState = { ...EMPTY_FORM };
  const p = personalOf(draft);          // previously saved personal data wins
  const src: Record<string, any> = draft.kind === 'returning'
    ? { ...(draft.data?.student ?? {}), ...p }
    : { ...(draft.data?.pre_approved ?? {}), ...p };

  const pick = (k: keyof FormState) => {
    const v = src[k];
    if (v !== undefined && v !== null) (f as any)[k] = String(v);
  };

  // student / shared fields
  ['seat_no', 'entry_year', 'student_email', 'student_name_mm', 'student_name_en',
   'student_race', 'student_religion', 'student_nrc', 'student_dob', 'student_birthplace',
   'state_region', 'township', 'student_phone', 'student_address', 'date',
   'academic_year', 'father_deceased_year', 'father_name_mm', 'father_name_en',
   'father_race', 'father_religion', 'father_nrc', 'father_info', 'father_address',
   'father_phone', 'mother_deceased_year', 'mother_name_mm', 'mother_name_en',
   'mother_race', 'mother_religion', 'mother_nrc', 'mother_info', 'mother_address',
   'mother_phone', 'year'].forEach(k => pick(k as keyof FormState));

  // pre_approved uses different key names
  if (draft.kind === 'new' && draft.data?.pre_approved) {
    const pre = draft.data.pre_approved;
    if (!f.student_name_mm && pre.student_name_mm) f.student_name_mm = pre.student_name_mm;
    if (!f.seat_no && pre.seat_no) f.seat_no = pre.seat_no;
    if (!f.student_nrc && pre.nrc) f.student_nrc = pre.nrc === NRC_PENDING ? NRC_PENDING : pre.nrc;
    if (!f.student_dob && pre.dob) f.student_dob = pre.dob;
    f.student_nrc_applying = f.student_nrc === NRC_PENDING;
  }
  if (draft.kind === 'returning') {
    // Canonical contract: year = study level, academic_year = session ('YYYY-YYYY')
    const nd = draft.data?.new_data ?? {};
    if (nd.academic_year) f.year = nd.academic_year;
    else if (src.year && !/^\d{4}-\d{4}$/.test(String(src.year))) f.year = String(src.year);
    f.academic_year = /^\d{4}-\d{4}$/.test(String(p.academic_year ?? ''))
      ? String(p.academic_year)
      : academicYearValue();
  } else {
    f.year = 'First Year';
    f.academic_year = /^\d{4}-\d{4}$/.test(String(p.academic_year ?? ''))
      ? String(p.academic_year)
      : academicYearValue();
  }
  return f;
}

const FieldErrorsCtx = createContext<Record<string, string>>({});

function Field({ label, children, field, span }: { label: string; children: React.ReactNode; field?: string; span?: boolean }) {
  const fieldErrors = useContext(FieldErrorsCtx);
  const err = field ? fieldErrors[field] : undefined;
  return (
    <div className={`relative pb-5 ${span ? 'md:col-span-2' : ''}`}>
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      {children}
      {err && <p className="error-message mt-1">{err}</p>}
    </div>
  );
}

export default function PersonalInfoPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <DraftGate id={id!}>
      {(draft) => <PersonalForm draft={draft} />}
    </DraftGate>
  );
}

function PersonalForm({ draft }: { draft: Draft }) {
  const navigate = useNavigate();
  const isReturning = draft.kind === 'returning';
  const [meta, setMeta] = useState<{ races: string[]; religions: string[]; majors: { code: string; label: string }[] } | null>(null);
  const [form, setForm] = useState<FormState>(() => buildInitialForm(draft));
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [photoRemoved, setPhotoRemoved] = useState(false);
  const [removeFlag, setRemoveFlag] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [langErr, setLangErr] = useState<Record<string, string>>({});

  const existingPhoto = draft.files?.photo || (draft.data?.personal?.photo_url ?? '');

  useEffect(() => {
    siteApi.meta().then((m: any) => setMeta(m)).catch(() => {});
  }, []);

  useEffect(() => {
    if (existingPhoto) setPhotoPreview(existingPhoto);
  }, [existingPhoto]);

  const set = (k: keyof FormState, v: string | boolean) => {
    setForm(prev => ({ ...prev, [k]: v }));
    setFieldErrors(prev => { const n = { ...prev }; delete n[k as string]; return n; });
  };

  /** For returning students: readonly like cur_form.php — but fields missing
      from the stored record stay editable so required data can be supplied. */
  const ro = (field: keyof FormState | string) => {
    if (!isReturning) return false;
    const v = (form as any)[field];
    return v !== undefined && v !== null && String(v).trim() !== '';
  };

  const fatherDeceased = form.father_deceased_year.trim() !== '';
  const motherDeceased = form.mother_deceased_year.trim() !== '';

  // Birthplace: state_region + township selects → hidden "State, Township"
  const birthplaceTownships = form.state_region ? (LOCATION[form.state_region] ?? []) : [];
  useEffect(() => {
    if (form.state_region && form.township) {
      set('student_birthplace', `${form.state_region}, ${form.township}`);
    } else if (!form.state_region || !form.township) {
      if (form.student_birthplace.includes(',')) {
        // keep in sync only when user is editing selects
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.state_region, form.township]);

  const handlePhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFieldErrors(prev => { const n = { ...prev }; delete n.photo; return n; });
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
      setFieldErrors(prev => ({ ...prev, photo: 'Sorry, only JPG, JPEG, & PNG files are allowed.' }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFieldErrors(prev => ({ ...prev, photo: 'Sorry, your file is too large (Max 5MB).' }));
      return;
    }
    setPhotoFile(file);
    setRemoveFlag(false);
    setPhotoRemoved(false);
    const reader = new FileReader();
    reader.onload = ev => setPhotoPreview(String(ev.target?.result ?? ''));
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview('');
    setRemoveFlag(true);
    setPhotoRemoved(true);
    setFieldErrors(prev => { const n = { ...prev }; delete n.photo; return n; });
  };

  const langFilter = (field: keyof FormState, lang: 'my' | 'en') => (e: ChangeEvent<HTMLInputElement>) => {
    const re = lang === 'my' ? MYANMAR_CHAR_RE : ENGLISH_CHAR_RE;
    const cleaned = e.target.value.replace(re, '');
    if (cleaned !== e.target.value) {
      setLangErr(prev => ({ ...prev, [field as string]: lang === 'my' ? 'မြန်မာစာသာရိုက်ထည့်ပါ။' : 'အင်္ဂလိပ်စာသာရိုက်ထည့်ပါ။' }));
    } else {
      setLangErr(prev => { const n = { ...prev }; delete n[field as string]; return n; });
    }
    set(field, cleaned);
  };

  const validateDob = (): string | null => {
    if (!form.student_dob) return null;
    const birth = new Date(form.student_dob);
    const now = new Date();
    if (birth > now) return 'မွေးသက္ကရာဇ်သည် ယနေ့ထက်နောက်ကျ၍မရပါ။';
    let age = now.getFullYear() - birth.getFullYear();
    const md = now.getMonth() - birth.getMonth();
    if (md < 0 || (md === 0 && now.getDate() < birth.getDate())) age--;
    if (age < 16) return 'အသက် ၁၆ နှစ်ပြည့်ပြီးသူဖြစ်ရပါမည်။';
    if (age > 100) return 'ထည့်သွင်းထားသော အသက်သည် မှန်ကန်မှုမရှိပါ။';
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const errs: Record<string, string> = {};
    const req = (cond: boolean, field: string, msg: string) => { if (cond) errs[field] = msg; };

    if (!photoPreview && !photoFile && draft.kind === 'new') errs.photo = 'ကျေးဇူးပြု၍ ဓာတ်ပုံထည့်သွင်းပါ။';
    req(!form.year, 'academic_year', 'သင်တန်းနှစ်ထည့်သွင်းရန်လိုအပ်ပါသည်။');
    req(!form.seat_no, 'seat_no', 'ခုံအမှတ်ထည့်သွင်းရန်လိုအပ်ပါသည်။');
    req(!form.student_email, 'student_email', 'emailထည့်ပေးပါရန်');
    req(!form.student_name_mm, 'student_name_mm', 'ကျောင်းသား/သူ၏ အမည် (မြန်မာ) ထည့်သွင်းရန်လိုအပ်ပါသည်။');
    req(!form.student_name_en, 'student_name_en', 'ကျောင်းသား/သူ၏ အမည် (အင်္ဂလိပ်) ထည့်သွင်းရန်လိုအပ်ပါသည်။');
    req(!form.student_race, 'student_race', 'ကျောင်းသား/သူ၏ လူမျိုးထည့်သွင်းရန်လိုအပ်ပါသည်။');
    req(!form.student_religion, 'student_religion', 'ကိုးကွယ်သည့်ဘာသာထည့်သွင်းရန်လိုအပ်ပါသည်။');
    req(!form.student_nrc, 'student_nrc', 'ကျောင်းသား/သူ၏ နိုင်ငံသားစိစစ်ရေးကတ်အမှတ် အပြည့်အစုံထည့်သွင်းရန်လိုအပ်ပါသည်။');
    req(!form.student_dob, 'student_dob', 'ကျောင်းသား/သူ၏ မွေးသက္ကရာဇ်ထည့်သွင်းရန်လိုအပ်ပါသည်။');
    req(!form.student_birthplace, 'student_birthplace', 'မွေးဖွားရာဇာတိထည့်သွင်းရန်လိုအပ်ပါသည်။');
    req(!form.student_phone, 'student_phone', 'ဖုန်းနံပါတ်ထည့်သွင်းရန်လိုအပ်ပါသည်။');
    req(!form.student_address, 'student_address', 'ဆက်သွယ်ရန်လိပ်စာထည့်သွင်းရန်လိုအပ်ပါသည်။');
    req(!form.date, 'date', 'ရက်စွဲထည့်သွင်းရန်လိုအပ်ပါသည်။');
    const dobErr = validateDob();
    if (dobErr) errs.student_dob = dobErr;

    if (!fatherDeceased) {
      req(!form.father_name_mm, 'father_name_mm', 'အဘ(အရင်း)၏ အမည် (မြန်မာ) ထည့်သွင်းရန်လိုအပ်ပါသည်။');
      req(!form.father_name_en, 'father_name_en', 'အဘ(အရင်း)၏ အမည် (အင်္ဂလိပ်) ထည့်သွင်းရန်လိုအပ်ပါသည်။');
      req(!form.father_religion, 'father_religion', 'အဘ(အရင်း)၏ ဘာသာထည့်သွင်းရန်လိုအပ်ပါသည်။');
      req(!form.father_race, 'father_race', 'အဘ(အရင်း)၏ လူမျိုးထည့်သွင်းရန်လိုအပ်ပါသည်။');
      req(!form.father_info, 'father_info', 'အဘ(အရင်း)၏ အလုပ်အကိုင်/ပညာအရည်အချင်း ထည့်သွင်းရန်လိုအပ်ပါသည်။');
      req(!form.father_nrc, 'father_nrc', 'အဘ(အရင်း)၏ နိုင်ငံသားစိစစ်ရေးကတ်အမှတ် အပြည့်အစုံထည့်သွင်းရန်လိုအပ်ပါသည်။');
      req(!form.father_address, 'father_address', 'အဘ(အရင်း)၏ ဆက်သွယ်ရန်လိပ်စာထည့်သွင်းရန်လိုအပ်ပါသည်။');
      req(!form.father_phone, 'father_phone', 'အဘ(အရင်း)၏ ဖုန်းနံပါတ်ထည့်သွင်းရန်လိုအပ်ပါသည်။');
    }
    if (!motherDeceased) {
      req(!form.mother_name_mm, 'mother_name_mm', 'အမိ(အရင်း)၏ အမည် (မြန်မာ) ထည့်သွင်းရန်လိုအပ်ပါသည်။');
      req(!form.mother_name_en, 'mother_name_en', 'အမိ(အရင်း)၏ အမည် (အင်္ဂလိပ်) ထည့်သွင်းရန်လိုအပ်ပါသည်။');
      req(!form.mother_religion, 'mother_religion', 'အမိ(အရင်း)၏ ဘာသာထည့်သွင်းရန်လိုအပ်ပါသည်။');
      req(!form.mother_race, 'mother_race', 'အမိ(အရင်း)၏ လူမျိုးထည့်သွင်းရန်လိုအပ်ပါသည်။');
      req(!form.mother_info, 'mother_info', 'အမိ(အရင်း)၏ အလုပ်အကိုင်/ပညာအရည်အချင်း ထည့်သွင်းရန်လိုအပ်ပါသည်။');
      req(!form.mother_nrc, 'mother_nrc', 'အမိ(အရင်း)၏ နိုင်ငံသားစိစစ်ရေးကတ်အမှတ် အပြည့်အစုံထည့်သွင်းရန်လိုအပ်ပါသည်။');
      req(!form.mother_address, 'mother_address', 'အမိ(အရင်း)၏ ဆက်သွယ်ရန်လိပ်စာထည့်သွင်းရန်လိုအပ်ပါသည်။');
      req(!form.mother_phone, 'mother_phone', 'အမိ(အရင်း)၏ ဖုန်းနံပါတ်ထည့်သွင်းရန်လိုအပ်ပါသည်။');
    }

    if (Object.keys(errs).length) {
      setFieldErrors(errs);
      const first = document.querySelector('.error-message');
      first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'student_nrc_applying') {
          fd.append(k, form.student_nrc_applying ? '1' : '0');
        } else {
          fd.append(k, String(v));
        }
      });
      if (photoFile) fd.append('photo', photoFile);
      if (removeFlag || photoRemoved) fd.append('remove_photo', '1');

      const res = await registerApi.savePersonal(draftIdFromUrl(), fd);
      // draft.id is the provider id; fall back to URL param
      const step = res.step;
      navigate(step === 'preferences'
        ? `/register/draft/${draftIdFromUrl()}/preferences`
        : `/register/draft/${draftIdFromUrl()}/accommodation`);
    } catch (err) {
      if (err instanceof ApiError) {
        const map = err.data?.errors as Record<string, string> | undefined;
        if (map && Object.keys(map).length) {
          const translated: Record<string, string> = {};
          Object.entries(map).forEach(([k, code]) => { translated[k] = errText(k, code); });
          setFieldErrors(translated);
        } else {
          setServerError(err.message || 'Validation failed.');
        }
      } else {
        setServerError('An error occurred. Please try again later.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // helper: current draft id from URL
  function draftIdFromUrl() {
    return window.location.pathname.split('/')[3];
  }

  const inputCls = 'mt-1 w-full px-3 py-2 border border-gray-300 rounded-md bg-white';
  const races = meta?.races ?? [];
  const religions = meta?.religions ?? [];
  const draftMajor = draft.data?.new_data?.major ?? draft.data?.student?.selected_major ?? '';

  const renderErr = (field: string) =>
    fieldErrors[field] ? <p className="error-message mt-1">{fieldErrors[field]}</p> : null;

  const parentColumn = (prefix: 'father' | 'mother', deceased: boolean, deceasedYear: string, setDeceasedYear: (v: string) => void) => (
    <div className="space-y-2">
      <h4 className="font-semibold text-gray-700 mt-2">{prefix === 'father' ? 'အဘ (အရင်း)' : 'အမိ (အရင်း)'}</h4>
      <Field label="ကွယ်လွန်သည့်ခုနှစ် (ကွယ်လွန်ပါက)" field={`${prefix}_deceased_year`}>
        <input type="text" className={inputCls} placeholder="ဥပမာ - 2010"
          value={deceasedYear} onChange={e => setDeceasedYear(e.target.value)} readOnly={ro(`${prefix}_deceased_year`)} />
      </Field>
      <Field label="အမည် (မြန်မာစာဖြင့်)" field={`${prefix}_name_mm`}>
        <input type="text" className={`${inputCls} myanmar-field`} value={(form as any)[`${prefix}_name_mm`]}
          onChange={langFilter(`${prefix}_name_mm` as keyof FormState, 'my')}
          readOnly={ro(`${prefix}_name_mm`)} />
        {langErr[`${prefix}_name_mm`] && <p className="error-message mt-1">{langErr[`${prefix}_name_mm`]}</p>}
      </Field>
      <Field label="အမည် (အင်္ဂလိပ်စာဖြင့်)" field={`${prefix}_name_en`}>
        <input type="text" className={`${inputCls} english-field`} value={(form as any)[`${prefix}_name_en`]}
          onChange={langFilter(`${prefix}_name_en` as keyof FormState, 'en')}
          readOnly={ro(`${prefix}_name_en`)} />
        {langErr[`${prefix}_name_en`] && <p className="error-message mt-1">{langErr[`${prefix}_name_en`]}</p>}
      </Field>
      <Field label="လူမျိုး" field={`${prefix}_race`}>
        <SelectOrInput meta={races} value={(form as any)[`${prefix}_race`]} onChange={v => set(`${prefix}_race` as keyof FormState, v)} readOnly={ro(`${prefix}_race`)} />
      </Field>
      <Field label="ကိုးကွယ်သည့်ဘာသာ" field={`${prefix}_religion`}>
        <SelectOrInput meta={religions} value={(form as any)[`${prefix}_religion`]} onChange={v => set(`${prefix}_religion` as keyof FormState, v)} readOnly={ro(`${prefix}_religion`)} />
      </Field>
      <Field label="နိုင်ငံသားစိစစ်ရေးကတ်အမှတ်" field={`${prefix}_nrc`}>
        <NrcInputGroup townships={TOWN} value={(form as any)[`${prefix}_nrc`]}
          onChange={v => set(`${prefix}_nrc` as keyof FormState, v)}
          readOnly={ro(`${prefix}_nrc`)} inputClassName="px-3 py-2" />
      </Field>
      <Field label="အလုပ်အကိုင်" field={`${prefix}_info`}>
        <textarea rows={2} className={`${inputCls} disable-on-deceased`} value={(form as any)[`${prefix}_info`]}
          onChange={e => set(`${prefix}_info` as keyof FormState, e.target.value)}
          disabled={deceased || ro(`${prefix}_info`)} readOnly={ro(`${prefix}_info`)} />
      </Field>
      <Field label="နေရပ်လိပ်စာ" field={`${prefix}_address`}>
        <textarea rows={2} className={`${inputCls} disable-on-deceased`} value={(form as any)[`${prefix}_address`]}
          onChange={e => set(`${prefix}_address` as keyof FormState, e.target.value)}
          disabled={deceased || ro(`${prefix}_address`)} readOnly={ro(`${prefix}_address`)} />
      </Field>
      <Field label="ဖုန်းနံပါတ်" field={`${prefix}_phone`}>
        <input type="tel" className={`${inputCls} disable-on-deceased`} value={(form as any)[`${prefix}_phone`]}
          onChange={e => set(`${prefix}_phone` as keyof FormState, e.target.value)}
          disabled={deceased || ro(`${prefix}_phone`)} readOnly={ro(`${prefix}_phone`)} />
      </Field>
    </div>
  );

  return (
    <WizardLayout currentStep={stepIndex('personal')} isReturning={isReturning}>
      <FieldErrorsCtx.Provider value={fieldErrors}>
      <div className="rform-body py-8 px-4">
        <form onSubmit={handleSubmit} encType="multipart/form-data" noValidate>
          <div className="max-w-4xl mx-auto bg-white p-3 py-3 sm:p-6 md:p-8 form-container">

            {/* Form Header */}
            <div className="flex justify-between items-start mb-4">
              <p className="text-sm text-gray-400">Form No. UTYCC-20</p>
              {!isReturning && (
                <div className="text-right">
                  <label className="block text-sm font-medium text-gray-500">ခုနှစ်</label>
                  <input type="text" className="mt-1 w-24 text-center bg-gray-100 rounded-md border-gray-200" value={form.academic_year} readOnly />
                </div>
              )}
            </div>

            <div className="text-center mb-8">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold form-title-blue">
                ကျောင်းသားအဖြစ်မှ မှတ်ပုံတင်ခွင့်တောင်းခံလွှာ{isReturning ? ' (ကျောင်းသားဟောင်း)' : ''}
              </h1>
              <h2 className="text-md sm:text-lg md:text-xl font-semibold form-subtitle-blue mt-2">
                နည်းပညာတက္ကသိုလ်(ရတနာပုံဆိုက်ဘာစီးတီး)</h2>
            </div>

            {serverError && (
              <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg mb-6">{serverError}</div>
            )}

            {/* Top Information Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="သင်တန်းနှစ်" field="academic_year">
                  {isReturning ? (
                    <select className={inputCls} value={form.year} disabled>
                      {['Second Year', 'Third Year', 'Fourth Year', 'Fifth Year', 'Final Year'].map(y => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                      {!['Second Year', 'Third Year', 'Fourth Year', 'Fifth Year', 'Final Year'].includes(form.year) && form.year && (
                        <option value={form.year}>{form.year}</option>
                      )}
                    </select>
                  ) : (
                    <input type="text" className={inputCls} name="year" value="First Year" readOnly />
                  )}
                </Field>

                {isReturning && (
                  <Field label="အထူးပြုဘာသာ">
                    <select className={inputCls} value={draftMajor} disabled>
                      {Object.entries(MAJOR_LABELS).filter(([k]) => ['IST', 'CE', 'EcE', 'PrE', 'AME'].includes(k)).map(([k, l]) => (
                        <option key={k} value={k}>{l}</option>
                      ))}
                    </select>
                  </Field>
                )}

                <Field label="ခုံအမှတ်" field="seat_no">
                  <input type="text" placeholder={isReturning ? 'ယခုနှစ်ခုံနံပါတ်' : 'တက္ကသိုလ်ဝင်တန်း ခုံအမှတ်'}
                    className={inputCls} value={form.seat_no} onChange={e => set('seat_no', e.target.value)} readOnly={ro('seat_no')} />
                </Field>

                <Field label="တက္ကသိုလ်ဝင်ရောက်သည့်နှစ်" field="entry_year">
                  <input type="text" className={inputCls} value={form.entry_year} onChange={e => set('entry_year', e.target.value)} readOnly={ro('entry_year') || !isReturning} />
                </Field>
              </div>

              {/* Photo upload */}
              <div id="photo-upload-area" className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-2 h-48">
                {!photoPreview ? (
                  <div className="text-center">
                    <span className="text-gray-500">ဓါတ်ပုံကပ်ရန်</span>
                    <button type="button" onClick={() => document.getElementById('photo_upload')?.click()}
                      className="mt-2 block mx-auto px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200">Upload</button>
                  </div>
                ) : (
                  <div className="relative w-full h-full">
                    <img src={photoPreview} alt="Photo Preview" className="w-full h-full object-contain rounded-lg" />
                    <div onClick={removePhoto} title="Remove Photo" className="absolute top-0.5 right-1 text-2xl cursor-pointer text-red-500">&times;</div>
                  </div>
                )}
                <input type="file" className="hidden" id="photo_upload" accept="image/*" onChange={handlePhoto} />
                <input type="hidden" name="remove_photo" value={removeFlag ? '1' : '0'} readOnly />
                {renderErr('photo')}
              </div>
            </div>

            {/* Student Information Section */}
            <section className="section-card p-4 sm:p-6">
              <h3 className="text-lg font-semibold mb-6 section-header pb-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <span>ကျောင်းသား/သူ၏ ကိုယ်ရေးအချက်အလက်</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                <Field label="အမည် (မြန်မာစာဖြင့်)" field="student_name_mm">
                  <input type="text" className={`${inputCls} myanmar-field`} value={form.student_name_mm}
                    onChange={langFilter('student_name_mm', 'my')} readOnly={ro('student_name_mm')} />
                  {langErr.student_name_mm && <p className="error-message mt-1">{langErr.student_name_mm}</p>}
                </Field>
                <Field label="အမည် (အင်္ဂလိပ်စာဖြင့်)" field="student_name_en">
                  <input type="text" className={`${inputCls} english-field`} value={form.student_name_en}
                    onChange={langFilter('student_name_en', 'en')} readOnly={ro('student_name_en')} />
                  {langErr.student_name_en && <p className="error-message mt-1">{langErr.student_name_en}</p>}
                </Field>
                <Field label="လူမျိုး" field="student_race">
                  <SelectOrInput meta={races} value={form.student_race} onChange={v => set('student_race', v)} readOnly={ro('student_race')} />
                </Field>
                <Field label="ကိုးကွယ်သည့်ဘာသာ" field="student_religion">
                  <SelectOrInput meta={religions} value={form.student_religion} onChange={v => set('student_religion', v)} readOnly={ro('student_religion')} />
                </Field>

                {/* NRC */}
                <div className="relative pb-5 md:col-span-2">
                  <div className="flex justify-between items-center">
                    <label className="block text-sm font-medium text-gray-700">နိုင်ငံသားစိစစ်ရေးကတ်အမှတ်</label>
                    {!isReturning && (
                      <div className="flex items-center">
                        <input type="checkbox" id="student_nrc_applying" checked={form.student_nrc_applying}
                          onChange={e => {
                            const checked = e.target.checked;
                            set('student_nrc_applying', checked);
                            set('student_nrc', checked ? NRC_PENDING : '');
                          }}
                          className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" />
                        <label htmlFor="student_nrc_applying" className="ml-2 block text-sm text-gray-900">လျှောက်ထားဆဲ</label>
                      </div>
                    )}
                  </div>
                  <NrcInputGroup townships={TOWN}
                    value={form.student_nrc}
                    onChange={v => set('student_nrc', v)}
                    applying={form.student_nrc_applying}
                    onApplyingChange={isReturning ? undefined : (c) => { set('student_nrc_applying', c); set('student_nrc', c ? NRC_PENDING : ''); }}
                    readOnly={ro('student_nrc')} inputClassName="px-3 py-2" />
                  {renderErr('student_nrc')}
                </div>

                <Field label="မွေးသက္ကရာဇ်" field="student_dob">
                  <input type="date" className={inputCls} value={form.student_dob}
                    min={new Date(new Date().getFullYear() - 100, new Date().getMonth(), new Date().getDate()).toISOString().split('T')[0]}
                    max={new Date().toISOString().split('T')[0]}
                    onChange={e => { set('student_dob', e.target.value); setFieldErrors(p => { const n = { ...p }; delete n.student_dob; return n; }); }}
                    readOnly={ro('student_dob')} />
                </Field>

                {/* Birthplace */}
                <Field label="မွေးဖွားရာဇာတိ" field="student_birthplace" span>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <select className={inputCls.replace('mt-1 ', '')} value={form.state_region}
                      disabled={ro('state_region')}
                      onChange={e => { set('state_region', e.target.value); set('township', ''); }}>
                      <option value="" disabled>တိုင်း/ပြည်နယ်</option>
                      {Object.keys(LOCATION).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <select className={inputCls.replace('mt-1 ', '')} value={form.township}
                      disabled={!form.state_region || ro('township')}
                      onChange={e => set('township', e.target.value)}>
                      <option value="" disabled>မြို့နယ်</option>
                      {birthplaceTownships.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <input type="hidden" name="student_birthplace" value={form.student_birthplace} readOnly />
                </Field>

                <Field label="ဆက်သွယ်ရန်ဖုန်းနံပါတ်" field="student_phone">
                  <input type="tel" className={inputCls} value={form.student_phone} placeholder="09xxxxxxxxx"
                    pattern="09\d{7,9}" maxLength={11}
                    onChange={e => set('student_phone', e.target.value)} readOnly={ro('student_phone')} />
                </Field>
                <Field label="E-mail" field="student_email">
                  <input type="email" className={inputCls} value={form.student_email} placeholder="example@gmail.com"
                    onChange={e => set('student_email', e.target.value)} readOnly={ro('student_email')} />
                </Field>
                <Field label="အမြဲတမ်း ဆက်သွယ်ရန်လိပ်စာ အပြည့်အစုံ" field="student_address" span>
                  <textarea rows={3} className={inputCls} value={form.student_address}
                    onChange={e => set('student_address', e.target.value)} readOnly={ro('student_address')} />
                </Field>
              </div>
            </section>

            {/* Parent Information Section */}
            <section className="section-card p-4 sm:p-6 mt-8">
              <h3 className="text-lg font-semibold mb-6 section-header pb-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M18 22a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M12 18h.01"/><path d="M12 14h.01"/><path d="M12 10h.01"/></svg>
                <span>မိဘ၏ ကိုယ်ရေးအချက်အလက်</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
                {parentColumn('father', fatherDeceased, form.father_deceased_year, v => set('father_deceased_year', v))}
                {parentColumn('mother', motherDeceased, form.mother_deceased_year, v => set('mother_deceased_year', v))}
              </div>
            </section>

            {/* Declaration and Signature */}
            <div className="mt-8">
              <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">ဖော်ပြပါအချက်အလက်များမှန်ကန်ကြောင်း ခံဝန်ကတိပြုပါသည်။ တစ်စုံတစ်ရာမှားယွင်းချက်ရှိပါက ကျွန်တော်/ကျွန်မ တာဝန်သာ ဖြစ်ပါသည်။</p>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end mt-12 gap-8 sm:gap-4">
                <div className="w-full sm:w-auto relative pb-5">
                  <label className="block text-sm font-medium text-gray-700">ရက်စွဲ</label>
                  <input type="text" className={inputCls} placeholder="ဥပမာ - 16-08-2024" value={form.date}
                    onChange={e => set('date', e.target.value)} readOnly={ro('date')} />
                  {renderErr('date')}
                </div>
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="nav-buttons mt-8 flex justify-between items-center">
              <a href="/register" className="text-gray-600 hover:text-gray-900 font-medium">Start Over</a>
              <button type="submit" disabled={submitting} className="nav-button-next">
                {submitting ? 'တင်သွင်းနေပါသည်...' : 'Next Step'}
              </button>
            </div>

            <div className="text-right text-xs text-gray-400 mt-6">
              <p>UTYCC/ SA/ F-20/ Rev-0/31-10-2022</p>
            </div>
          </div>
        </form>
      </div>
      </FieldErrorsCtx.Provider>
    </WizardLayout>
  );
}

/** Race/religion: select from meta lists when available, else free text input (PHP parity). */
function SelectOrInput({ meta, value, onChange, readOnly }: {
  meta: string[]; value: string; onChange: (v: string) => void; readOnly?: boolean;
}) {
  const cls = 'mt-1 w-full px-3 py-2 border border-gray-300 rounded-md bg-white';
  if (readOnly) {
    return <input type="text" className={cls} value={value} readOnly />;
  }
  if (meta.length === 0) {
    return <input type="text" className={cls} value={value} onChange={e => onChange(e.target.value)} />;
  }
  const options = value && !meta.includes(value) ? [value, ...meta] : meta;
  return (
    <select className={cls} value={value} onChange={e => onChange(e.target.value)}>
      <option value="">— ရွေးချယ်ပါ —</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}
