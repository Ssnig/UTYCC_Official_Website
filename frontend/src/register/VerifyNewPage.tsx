import { FormEvent, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import NrcInputGroup from './NrcInputGroup';
import { verifyNewNrcTownships } from './data/verifyNewNrcTownships';
import { toMyanmarNumberString, NRC_PENDING } from './nrc';
import { registerApi, ApiError } from '../api/client';
import './register.css';

const TOWN = verifyNewNrcTownships as unknown as Record<string, readonly string[]>;

export default function VerifyNewPage() {
  const navigate = useNavigate();
  const [studentName, setStudentName] = useState('');
  const [sequenceNo, setSequenceNo] = useState('');
  const [seatNo, setSeatNo] = useState('');
  const [nrc, setNrc] = useState('');
  const [nrcApplying, setNrcApplying] = useState(false);
  const [dob, setDob] = useState(''); // YYYY-MM-DD
  const [dobY, setDobY] = useState('');
  const [dobM, setDobM] = useState('');
  const [dobD, setDobD] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const currentYear = new Date().getFullYear();
  const years = useMemo(() => {
    const arr: number[] = [];
    for (let i = currentYear - 16; i >= currentYear - 100; i--) arr.push(i);
    return arr;
  }, [currentYear]);
  const months = useMemo(() => Array.from({ length: 12 }, (_, i) => i + 1), []);
  const daysInMonth = dobY && dobM ? new Date(parseInt(dobY), parseInt(dobM), 0).getDate() : 0;
  const days = useMemo(() => Array.from({ length: daysInMonth }, (_, i) => i + 1), [daysInMonth]);

  const updateDob = (y: string, m: string, d: string) => {
    setDobY(y); setDobM(m); setDobD(d);
    setDob(y && m && d ? `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` : '');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const local: string[] = [];
    if (!sequenceNo.trim()) local.push('စဉ် (ကျောင်းဝင်အမှတ်) ဖြည့်သွင်းရန် လိုအပ်ပါသည်။');
    if (!seatNo.trim()) local.push('တက္ကသိုလ်ဝင်တန်း ခုံအမှတ်ဖြည့်သွင်းရန် လိုအစ်ပါသည်။'.replace('လိုအစ်', 'လိုအပ်'));
    if (!studentName.trim()) local.push('ကျောင်းသား/သူ အမည် (မြန်မာ) ဖြည့်သွင်းရန် လိုအပ်ပါသည်။');
    const finalNrc = nrcApplying ? NRC_PENDING : nrc;
    if (!finalNrc) local.push('နိုင်ငံသားစိစစ်ရေးကတ်အမှတ် ဖြည့်သွင်းရန် လိုအပ်ပါသည်။');
    if (!dob) local.push('မွေးသက္ကရာဇ် ဖြည့်သွင်းရန် လိုအစ်ပါသည်။'.replace('လိုအစ်', 'လိုအပ်'));
    if (local.length) { setErrors(local); return; }

    setSubmitting(true);
    setErrors([]);
    try {
      const res = await registerApi.verifyNew({
        sequence_no: sequenceNo.trim(),
        seat_no: seatNo.trim(),
        student_name_mm: studentName.trim(),
        nrc: finalNrc,
        dob,
      });
      navigate(`/register/draft/${res.draftId}/personal`);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 429) {
          setErrors(['စမ်းသပ်မှု အကြိမ်များလွန်းနေပါသည်။ ကျေးဇူးပြု၍ ခဏနောက်မှ ပြန်လည်ကြိုးစားပါ။']);
        } else {
          setErrors([err.message || 'Verification failed. Please check your details.']);
        }
      } else {
        setErrors(['An error occurred. Please try again later.']);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls = 'w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white';

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center p-4 bg-gray-100">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12">
            <div className="text-center mb-8">
              <img src="/Img/logo/utycc_logo.png" alt="UTYCC Logo" className="mx-auto w-20 h-20 mb-4" />
              <h1 className="text-3xl font-extrabold text-gray-800">Enrollment Verification</h1>
              <p className="text-gray-500 mt-2">"တက္ကသိုလ်ဝင်ခွင့်ရရှိသူများစာရင်း"မှ အချက်အလက်များကိုထည့်သွင်းရန်</p>
            </div>

            {errors.length > 0 && (
              <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg mb-6" role="alert">
                {errors.map((er, i) => <p key={i}>{er}</p>)}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="student_name_mm" className="block text-sm font-medium text-gray-700 mb-1">ကျောင်းသား/သူ အမည် (မြန်မာ)</label>
                <input type="text" id="student_name_mm" value={studentName}
                  onChange={e => setStudentName(e.target.value)} required className={inputCls}
                  placeholder="e.g., မောင်အောင်အောင်" />
              </div>

              <div>
                <label htmlFor="sequence_no" className="block text-sm font-medium text-gray-700 mb-1">စဉ် (ကျောင်းဝင်အမှတ်)</label>
                <input type="text" id="sequence_no" value={sequenceNo}
                  onChange={e => setSequenceNo(toMyanmarNumberString(e.target.value))} required className={inputCls}
                  placeholder="e.g., ၁၂၃" />
              </div>

              <div>
                <label htmlFor="seat_no" className="block text-sm font-medium text-gray-700 mb-1">တက္ကသိုလ်ဝင်တန်း ခုံအမှတ်</label>
                <input type="text" id="seat_no" value={seatNo}
                  onChange={e => setSeatNo(e.target.value)} required className={inputCls}
                  placeholder="e.g., ဆပလ ၃၇၉၉" />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-gray-700">နိုင်ငံသားစိစစ်ရေးကတ်အမှတ်</label>
                  <div className="flex items-center">
                    <input type="checkbox" id="nrc_applying" checked={nrcApplying}
                      onChange={e => { setNrcApplying(e.target.checked); if (e.target.checked) setNrc(''); }}
                      className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500" />
                    <label htmlFor="nrc_applying" className="ml-2 block text-sm text-gray-900">လျှောက်ထားဆဲ</label>
                  </div>
                </div>
                <NrcInputGroup
                  townships={TOWN}
                  value={nrcApplying ? NRC_PENDING : nrc}
                  onChange={setNrc}
                  applying={nrcApplying}
                  onApplyingChange={setNrcApplying}
                  inputClassName="border-gray-300 rounded-xl px-4 py-3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">မွေးသက္ကရာဇ်</label>
                <div className="grid grid-cols-3 gap-3">
                  <select value={dobY} onChange={e => updateDob(e.target.value, dobM, dobD)} required className={inputCls} aria-label="ခုနှစ်">
                    <option value="">ခုနှစ်</option>
                    {years.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                  <select value={dobM} onChange={e => updateDob(dobY, e.target.value, dobD)} required className={inputCls} aria-label="လ">
                    <option value="">လ</option>
                    {months.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                  <select value={dobD} onChange={e => updateDob(dobY, dobM, e.target.value)} required className={inputCls} aria-label="ရက်">
                    <option value="">ရက်</option>
                    {days.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              <button type="submit" disabled={submitting}
                className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-indigo-700 transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-60">
                {submitting ? 'စစ်ဆေးနေပါသည်...' : 'Verify & Proceed'}
              </button>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
