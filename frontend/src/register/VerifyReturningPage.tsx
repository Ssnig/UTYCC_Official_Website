import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NrcInputGroup from './NrcInputGroup';
import { nrcTownships as verifyReturningNrcTownships } from './data/verifyReturningNrcTownships';
import { registerApi, ApiError } from '../api/client';
import './register.css';

const TOWN = verifyReturningNrcTownships as unknown as Record<string, readonly string[]>;

// PHP verify_student.php academic year options (Second Year – Final Year)
const YEARS = ['Second Year', 'Third Year', 'Fourth Year', 'Fifth Year', 'Final Year'];

// PHP verify_student.php major options (values match backend MAJORS after uppercase)
const MAJORS = [
  { value: 'IST', label: 'Information Science Technology (IST)' },
  { value: 'CE', label: 'Computer Engineering (CE)' },
  { value: 'ECE', label: 'Electronics Engineering (EcE)' },
  { value: 'PRE', label: 'Precision Engineering (PrE)' },
  { value: 'AME', label: 'Advanced Materials Engineering (AME)' },
];

export default function VerifyReturningPage() {
  const navigate = useNavigate();
  const [nameMm, setNameMm] = useState('');
  const [prevSeat, setPrevSeat] = useState('');
  const [currSeat, setCurrSeat] = useState('');
  const [nrc, setNrc] = useState('');
  const [dob, setDob] = useState('');
  const [year, setYear] = useState('');
  const [major, setMajor] = useState('');
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [maskedEmail, setMaskedEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const inputCls = 'mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const local: string[] = [];
    if (!nameMm.trim()) local.push('ကျောင်းသား/သူ အမည် (မြန်မာ) ထည့်သွင်းရန်လိုအပ်ပါသည်။');
    if (!prevSeat.trim()) local.push('အရင်နှစ် ခုံအမှတ် ထည့်သွင်းရန်လိုအပ်ပါသည်။');
    if (!currSeat.trim()) local.push('အခုနှစ် ခုံအမှတ် ထည့်သွင်းရန်လိုအပ်ပါသည်။');
    if (!nrc) local.push('နိုင်ငံသားစိစစ်ရေးကတ်အမှတ် ထည့်သွင်းရန်လိုအပ်ပါသည်။');
    if (!dob) local.push('မွေးသက္ကရာဇ် ထည့်သွင်းရန်လိုအပ်ပါသည်။');
    if (!year) local.push('ယခုသင်တန်းနှစ် ရွေးချယ်ရန်လိုအပ်ပါသည်။');
    if (!major) local.push('အထူးပြုဘာသာ ရွေးချယ်ရန်လိုအပ်ပါသည်။');
    if (local.length) { setErrors(local); return; }

    setSubmitting(true);
    setErrors([]);
    try {
      const res = await registerApi.verifyReturning({
        student_name_mm: nameMm.trim(),
        previous_seat_no: prevSeat.trim(),
        current_seat_no: currSeat.trim(),
        student_nrc: nrc,
        student_dob: dob,
        academic_year: year,
        major,
      });
      if (res.otpRequired && res.challengeId) {
        setChallengeId(res.challengeId);
        setMaskedEmail(res.maskedEmail || '');
        setOtp('');
      } else if (res.draftId) {
        navigate(`/register/draft/${res.draftId}/personal`);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 429) {
          setErrors(['စမ်းသပ်မှု အကြိမ်များလွန်းနေပါသည်။ ကျေးဇူးပြု၍ ခဏနောက်မှ ပြန်လည်ကြိုးစားပါ။']);
        } else {
          setErrors([err.message || 'သင်ဖြည့်သွင်းလိုက်သော အချက်အလက်များသည် မှတ်တမ်းများနှင့် ကိုက်ညီမှုမရှိပါ။ ကျေးဇူးပြု၍ ပြန်လည်စစ်ဆေးပါ။']);
        }
      } else {
        setErrors(['An error occurred. Please try again later.']);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (!challengeId) return;
    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setErrors(['ဂဏန်း ၆ လုံးပါ အတည်ပြုကုဒ်ကို မှန်ကန်စွာ ထည့်သွင်းပါ။']);
      return;
    }
    setSubmitting(true);
    setErrors([]);
    try {
      const res = await registerApi.confirmReturningOtp({ challengeId, otp: cleanOtp });
      navigate(`/register/draft/${res.draftId}/personal`);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors([err.message || 'အတည်ပြုကုဒ် မမှန်ကန်ပါ သို့မဟုတ် သက်တမ်းကုန်ဆုံးသွားပါပြီ။']);
      } else {
        setErrors(['An error occurred. Please try again later.']);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex flex-col">
      <main className="flex-1 flex items-center justify-center p-4 bg-gray-100">
        <div className="w-full max-w-lg mx-auto bg-white p-8 rounded-2xl shadow-xl">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-gray-800">ကျောင်းသားဟောင်း အချက်အလက် စစ်ဆေးခြင်း</h1>
            <p className="text-gray-500 mt-2">သင်၏ အချက်အလက်များကို ဖြည့်စွက်၍ အတည်ပြုပါ။</p>
          </div>

          {errors.length > 0 && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-lg" role="alert">
              {errors.map((er, i) => <p key={i} className="error-message">{er}</p>)}
            </div>
          )}

          {challengeId ? (
            <form onSubmit={handleConfirmOtp} noValidate>
              <div className="space-y-6">
                <div className="bg-indigo-50 border border-indigo-200 text-indigo-800 p-4 rounded-lg text-sm">
                  သင်၏ အီးမေးလ် <strong>{maskedEmail}</strong> သို့ ဂဏန်း ၆ လုံးပါ အတည်ပြုကုဒ် ပေးပို့ထားပါသည်။ (၁၀ မိနစ်အတွင်း ထည့်သွင်းပါ)
                </div>

                <div>
                  <label htmlFor="otp_code" className="block text-sm font-medium text-gray-700">အတည်ပြုကုဒ် (6-digit OTP)</label>
                  <input
                    type="text"
                    id="otp_code"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    required
                    className={`${inputCls} text-center tracking-widest text-lg font-mono`}
                  />
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3">
                <button type="submit" disabled={submitting}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-full shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-transform transform hover:scale-105 disabled:opacity-60">
                  {submitting ? 'အတည်ပြုနေပါသည်...' : 'ကုဒ်အတည်ပြုပြီး ဆက်လက်လုပ်ဆောင်ရန်'}
                </button>
                <button type="button" disabled={submitting}
                  onClick={() => { setChallengeId(null); setOtp(''); setErrors([]); }}
                  className="w-full py-2.5 px-4 border border-gray-300 rounded-full text-sm font-medium text-gray-700 hover:bg-gray-50">
                  နောက်သို့ပြန်သွားရန်
                </button>
              </div>
            </form>
          ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className="space-y-6">
              <div>
                <label htmlFor="student_name_mm" className="block text-sm font-medium text-gray-700">အမည် (မြန်မာစာဖြင့်)</label>
                <input type="text" id="student_name_mm" value={nameMm} onChange={e => setNameMm(e.target.value)} required className={inputCls} />
              </div>

              <div>
                <label htmlFor="previous_seat_no" className="block text-sm font-medium text-gray-700">အရင်နှစ် ခုံအမှတ်</label>
                <input type="text" id="previous_seat_no" value={prevSeat} onChange={e => setPrevSeat(e.target.value)} required className={inputCls} />
              </div>

              <div>
                <label htmlFor="current_seat_no" className="block text-sm font-medium text-gray-700">အခုနှစ် ခုံအမှတ်</label>
                <input type="text" id="current_seat_no" value={currSeat} onChange={e => setCurrSeat(e.target.value)} required className={inputCls} />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">နိုင်ငံသားစိစစ်ရေးကတ်အမှတ်</label>
                <div className="mt-1">
                  <NrcInputGroup townships={TOWN} value={nrc} onChange={setNrc} inputClassName="px-3 py-2" />
                </div>
              </div>

              <div>
                <label htmlFor="student_dob" className="block text-sm font-medium text-gray-700">မွေးသက္ကရာဇ်</label>
                <input type="date" id="student_dob" value={dob} onChange={e => setDob(e.target.value)} required className={inputCls} />
              </div>

              <hr className="border-gray-200" />

              <div>
                <label htmlFor="academic_year" className="block text-sm font-medium text-gray-700">ယခုသင်တန်းနှစ်</label>
                <select id="academic_year" value={year} onChange={e => setYear(e.target.value)} required className={inputCls}>
                  <option value="" disabled>သင်တန်းနှစ်ကို ရွေးချယ်ပါ</option>
                  {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>

              <div>
                <label htmlFor="major" className="block text-sm font-medium text-gray-700">အထူးပြုဘာသာ</label>
                <select id="major" value={major} onChange={e => setMajor(e.target.value)} required className={inputCls}>
                  <option value="" disabled>အထူးပြုဘာသာ ရွေးချယ်ပါ</option>
                  {MAJORS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                </select>
              </div>
            </div>

            <div className="mt-8">
              <button type="submit" disabled={submitting}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-full shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-transform transform hover:scale-105 disabled:opacity-60">
                {submitting ? 'စစ်ဆေးနေပါသည်...' : 'အချက်အလက် စစ်ဆေးရန်'}
              </button>
            </div>
          </form>
          )}
        </div>
      </main>
    </div>
  );
}
