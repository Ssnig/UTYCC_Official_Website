import { type FormEvent, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { registerApi, ApiError } from '../api/client';
import { DraftGate, personalOf, type Draft } from './DraftContext';
import WizardLayout, { stepIndex } from './WizardLayout';
import './register.css';

const AVAILABLE_MAJORS = [
  { code: 'IST', label: 'သတင်းအချက်အလက်သိပ္ပံနှင့် နည်းပညာအင်ဂျင်နီယာဘာသာရပ်(IST)' },
  { code: 'CE', label: 'ကွန်ပျူတာအင်ဂျင်နီယာ ဘာသာရပ်(CE)' },
  { code: 'ECE', label: 'အီလက်ထရောနစ် အင်ဂျင်နီယာ ဘာသာရပ်(EcE)' },
  { code: 'PRE', label: 'တိကျပစ္စည်းထုတ်လုပ်မှု အင်ဂျင်နီယာ ဘာသာရပ်(PrE)' },
  { code: 'AME', label: 'အဆင့်မြင့် ဒြပ်ပစ္စည်း အင်ဂျင်နီယာ ဘာသာရပ်(AME)' },
] as const;

const VALID_CODES: readonly string[] = AVAILABLE_MAJORS.map(m => m.code);

export default function PreferencesPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <DraftGate id={id!}>
      {(draft) => {
        if (draft.kind !== 'new') {
          return <Navigate to={`/register/draft/${id}/accommodation`} replace />;
        }
        return <PreferencesForm id={id!} draft={draft} />;
      }}
    </DraftGate>
  );
}

function PreferencesForm({ id, draft }: { id: string; draft: Draft }) {
  const navigate = useNavigate();
  const personal = personalOf(draft);

  const [prefs, setPrefs] = useState<string[]>(() => {
    const saved = draft.data?.preferences;
    if (Array.isArray(saved) && saved.length === 5) {
      return saved.map((p: string) => String(p || '').toUpperCase());
    }
    return ['', '', '', '', ''];
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [duplicateError, setDuplicateError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (index: number, value: string) => {
    setPrefs(prev => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
    setFieldErrors(prev => {
      const next = { ...prev };
      delete next[`preference${index + 1}`];
      return next;
    });
    setDuplicateError(null);
    setServerError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setDuplicateError(null);

    const errs: Record<string, string> = {};
    prefs.forEach((p, i) => {
      if (!p) {
        errs[`preference${i + 1}`] = 'ဦးစားပေး ဘာသာရပ် ရွေးချယ်ရန်လိုအပ်ပါသည်။';
      } else if (!VALID_CODES.includes(p)) {
        errs[`preference${i + 1}`] = 'သင်ရွေးချယ်လိုက်သော ဘာသာရပ်သည် ရွေးချယ်ခွင့်မရှိပါ။';
      }
    });

    if (Object.keys(errs).length === 0 && new Set(prefs).size !== 5) {
      setDuplicateError('ဦးစားပေး ဘာသာရပ်များ တူညီနေ၍မရပါ။ ကျေးဇူးပြု၍ မတူညီသော ဘာသာရပ်များကို ရွေးချယ်ပါ။');
      return;
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      const payload: Record<string, string> = {
        preference1: prefs[0],
        preference2: prefs[1],
        preference3: prefs[2],
        preference4: prefs[3],
        preference5: prefs[4],
      };
      const res = await registerApi.savePreferences(id, payload);
      navigate(res.step === 'accommodation' ? `/register/draft/${id}/accommodation` : `/register/draft/${id}/accommodation`);
    } catch (err) {
      if (err instanceof ApiError) {
        const map = err.data?.errors as Record<string, string> | undefined;
        if (map?.preferences === 'duplicates') {
          setDuplicateError('ဦးစားပေး ဘာသာရပ်များ တူညီနေ၍မရပါ။ ကျေးဇူးပြု၍ မတူညီသော ဘာသာရပ်များကို ရွေးချယ်ပါ။');
        } else if (map && Object.keys(map).length) {
          const translated: Record<string, string> = {};
          Object.entries(map).forEach(([k]) => {
            translated[k] = 'သင်ရွေးချယ်လိုက်သော ဘာသာရပ်သည် ရွေးချယ်ခွင့်မရှိပါ။';
          });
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

  return (
    <WizardLayout currentStep={stepIndex('preferences')} isReturning={false}>
      <div className="rform-body py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} noValidate>
            <section className="form-section" id="major-application">
              <div className="form-header">
                <h1 className="form-title">နည်းပညာတက္ကသိုလ် (ရတနာပုံဆိုက်ဘာစီးတီး)</h1>
                <h2 className="form-subtitle">အထူးပြုဘာသာရပ် ဦးစားပေးလျှောက်လွှာ</h2>
              </div>

              {personal.student_name_mm && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200 grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm text-gray-700">
                  <div><span className="font-semibold">အမည်:</span> {personal.student_name_mm}</div>
                  <div><span className="font-semibold">ခုံအမှတ်:</span> {personal.seat_no || '-'}</div>
                  <div><span className="font-semibold">ရက်စွဲ:</span> {personal.date || '-'}</div>
                </div>
              )}

              {serverError && (
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg mb-6">
                  {serverError}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left Column: Available Majors */}
                <div>
                  <h4 className="font-semibold mb-3 text-gray-800">ရွေးချယ်နိုင်သော အထူးပြုဘာသာရပ်များ</h4>
                  <div className="space-y-2 bg-gray-50 p-4 rounded-lg border border-gray-200">
                    {AVAILABLE_MAJORS.map(m => (
                      <p key={m.code} className="text-sm text-gray-700">- {m.label}</p>
                    ))}
                  </div>
                  <div className="mt-4">
                    <Link
                      to="/about"
                      target="_blank"
                      className="inline-flex items-center text-blue-600 hover:text-blue-800 hover:underline font-semibold transition-colors duration-300 text-sm"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      Major များအကြောင်း အသေးစိတ်ကြည့်ရန်
                    </Link>
                  </div>
                </div>

                {/* Right Column: User's Preferences */}
                <div>
                  <h4 className="font-semibold mb-3 text-gray-800">တက်ရောက်လိုသောဦးစားပေးအစီအစဥ်</h4>
                  <div className="space-y-3">
                    {duplicateError && (
                      <p className="text-red-500 text-sm bg-red-50 p-2 rounded">{duplicateError}</p>
                    )}

                    {[0, 1, 2, 3, 4].map(i => (
                      <div key={i}>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-700 w-6">{i + 1}။</span>
                          <select
                            name={`preference${i + 1}`}
                            value={prefs[i]}
                            onChange={e => handleChange(i, e.target.value)}
                            className="form-input flex-grow bg-white"
                          >
                            <option value="">ဦးစားပေး ဘာသာရပ် ရွေးချယ်ပါ</option>
                            {AVAILABLE_MAJORS.map(m => (
                              <option key={m.code} value={m.code}>{m.label}</option>
                            ))}
                          </select>
                        </div>
                        {fieldErrors[`preference${i + 1}`] && (
                          <span className="text-red-500 text-sm block pl-8 mt-1">
                            {fieldErrors[`preference${i + 1}`]}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Note Section */}
              <div className="mt-6 p-4 bg-blue-50 border-l-4 border-blue-500 text-blue-800 rounded-r-lg">
                <p className="font-bold">မှတ်ချက်</p>
                <p className="text-sm mt-1">
                  သင်ကြားခွင့်ပြုမည့် ဦးစားပေးအဓိက ဘာသာရပ်ကို ကျောင်းသား၊ကျောင်းသူ၏ တက္ကသိုလ်ဝင် စာမေးပွဲတွင် ရူပဗေဒ၊ ဓာတုဗေဒ၊ သင်္ချာနှင့် အင်္ဂလိပ်စာ (၄) ဘာသာပေါင်းရမှတ်၊ ကျောင်းသား၊ ကျောင်းသူ၏ ဦးစားပေး လျှောက်ထားမှုနှင့် သက်ဆိုင်ရာပညာရပ်အတွက် ကျောင်းသား၊ကျောင်းသူ လက်ခံနိုင်မှုဦးရေ ကန့်သတ်ချက်အပေါ်တွင် မူတည်၍ အချိုးကျခွဲဝေ သတ်မှတ်ပေးမည်ဖြစ်ပြီး ပြည့်စုံစွာ ဖြည့်စွက်ခြင်းမရှိပါက ရွေးချယ်ရေး အဖွဲ့က သတ်မှတ်ပေးသော သင်တန်းကိုသာ တက်ရောက်ရမည် ဖြစ်သည်။
                </p>
              </div>
            </section>

            {/* Navigation Buttons */}
            <div className="nav-buttons mt-8 flex justify-between">
              <Link
                to={`/register/draft/${id}/personal`}
                className="nav-button bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-6 rounded-full"
              >
                Back
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="nav-button-next disabled:opacity-60"
              >
                {submitting ? 'Saving...' : 'Next'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </WizardLayout>
  );
}
