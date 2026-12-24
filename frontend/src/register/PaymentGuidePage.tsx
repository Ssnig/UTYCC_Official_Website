import { type ChangeEvent, type DragEvent, type FormEvent, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { registerApi, ApiError } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import { DraftGate, type Draft } from './DraftContext';
import WizardLayout, { stepIndex } from './WizardLayout';
import './register.css';

const DICT = {
  title: { my: 'ငွေပေးချေမှုလမ်းညွှန်', en: 'Payment Guide' },
  step1: { my: 'အဆင့် ၁', en: 'Step 1' },
  step2: { my: 'အဆင့် ၂', en: 'Step 2' },
  step3: { my: 'အဆင့် ၃', en: 'Step 3' },
  step4: { my: 'အဆင့် ၄', en: 'Step 4' },
  text1: { my: 'KBZPay အက်ပ်တွင် QuickPay သို့သွားပါ။', en: 'Go to QuickPay in the KBZPay app.' },
  text2: { my: 'အမျိုးအစားများ တွင် ပညာရေး ကိုရွေးချယ်ပါ။', en: 'Select Education in Categories.' },
  text3: { my: 'စာရင်းထဲမှ University of Technology (YCC) ကိုရှာပါ။', en: 'Search for University of Technology (YCC) in the list.' },
  text4: { my: 'လိုအပ်သောအချက်အလက်များကိုဖြည့်ပြီး တင်သွင်းပါ။', en: 'Fill in the required information and Submit.' },
  uploadTitle: { my: 'ငွေပေးချေပြီးကြောင်း ပြေစာတင်ရန်', en: 'Upload Payment Receipt' },
  uploadInstruction: {
    my: 'ငွေပေးချေမှုပြုလုပ်ပြီးနောက် အောင်မြင်ကြောင်း ငွေလွှဲပြေစာ Screenshot ကို ဤနေရာတွင် တင်ပေးပါ။',
    en: 'After making the payment, please upload a screenshot of your successful transaction here.',
  },
  uploadButton: { my: 'Upload တင်ပြီး ရှေ့ဆက်မည်', en: 'Upload and Complete' },
  payLaterButton: { my: 'ကျောင်းရောက်မှ ပေးချေမည် (Pay on Arrival)', en: 'Pay on Arrival (Skip Receipt)' },
};

const STEPS = [
  { stepKey: 'step1', textKey: 'text1', img: '/Img/payment-guide/step1.jpeg', reverse: false },
  { stepKey: 'step2', textKey: 'text2', img: '/Img/payment-guide/step2.jpeg', reverse: true },
  { stepKey: 'step3', textKey: 'text3', img: '/Img/payment-guide/step3.jpeg', reverse: false },
  { stepKey: 'step4', textKey: 'text4', img: '/Img/payment-guide/step4.jpeg', reverse: true },
] as const;

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'application/pdf'];
const MAX_SIZE = 5 * 1024 * 1024;

export default function PaymentGuidePage() {
  const { id } = useParams<{ id: string }>();
  return (
    <DraftGate id={id!}>
      {(draft) => <PaymentGuideInner id={id!} draft={draft} />}
    </DraftGate>
  );
}

function PaymentGuideInner({ id, draft }: { id: string; draft: Draft }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const isReturning = draft.kind === 'returning';

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const acceptFile = (f: File | undefined) => {
    setError(null);
    if (!f) return;
    if (!ALLOWED_TYPES.includes(f.type)) {
      setError('Sorry, only JPG, JPEG, PNG, GIF & PDF files are allowed.');
      return;
    }
    if (f.size > MAX_SIZE) {
      setError('Sorry, your file is too large. Maximum size is 5MB.');
      return;
    }
    setFile(f);
    if (f.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = ev => setPreview(String(ev.target?.result ?? ''));
      reader.readAsDataURL(f);
    } else {
      setPreview('');
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    acceptFile(e.target.files?.[0]);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    acceptFile(e.dataTransfer.files?.[0]);
  };

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!file) {
      setError('Please select a payment receipt file to upload.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('receipt', file);
      await registerApi.uploadReceipt(id, fd);
      navigate(`/register/draft/${id}/review`);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message || 'Failed to upload receipt.');
      } else {
        setError('An error occurred. Please try again later.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayLater = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await registerApi.setPaymentChoice(id, 'later');
      navigate(`/register/draft/${id}/review`);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message || 'Failed to save payment choice.');
      } else {
        setError('An error occurred. Please try again later.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <WizardLayout currentStep={stepIndex('payment')} isReturning={isReturning}>
      <main className="py-10 px-4 bg-slate-50">
        <h1 className="text-3xl sm:text-4xl font-bold text-center text-blue-900 mb-8">
          {t('title', DICT)}
        </h1>

        <section className="max-w-5xl mx-auto bg-white rounded-2xl shadow-lg p-6 sm:p-12 space-y-14">
          {STEPS.map(s => (
            <div
              key={s.stepKey}
              className={`grid grid-cols-1 md:grid-cols-2 gap-8 items-center ${s.reverse ? 'md:[&>*:first-child]:order-2' : ''}`}
            >
              <div className="text-center space-y-3">
                <h2 className="text-2xl sm:text-3xl font-bold text-blue-800">{t(s.stepKey, DICT)}</h2>
                <p className="text-lg sm:text-xl text-gray-700 leading-relaxed">{t(s.textKey, DICT)}</p>
              </div>
              <div className="flex justify-center">
                <img
                  src={s.img}
                  alt={t(s.stepKey, DICT)}
                  className="max-h-96 w-auto rounded-lg shadow-sm border border-gray-200 object-contain"
                  loading="lazy"
                />
              </div>
            </div>
          ))}

          <div className="border-t-2 border-dashed border-gray-300 my-10" />

          <div className="text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-blue-900 mb-3">
              {t('uploadTitle', DICT)}
            </h2>
            <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
              {t('uploadInstruction', DICT)}
            </p>

            {error && (
              <div className="max-w-xl mx-auto mb-6 p-4 rounded-lg bg-red-100 text-red-800 text-sm">
                {error}
              </div>
            )}

            <form
              onSubmit={handleUpload}
              className="max-w-xl mx-auto bg-slate-50 p-6 sm:p-8 rounded-2xl shadow-inner border border-gray-200"
            >
              <div
                onClick={() => document.getElementById('receipt-upload')?.click()}
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                className={`mb-6 border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition ${
                  dragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white hover:bg-gray-50'
                }`}
              >
                <input
                  type="file"
                  id="receipt-upload"
                  accept="image/png,image/jpeg,image/gif,application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {!file ? (
                  <div>
                    <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <p className="text-gray-600 font-medium">Drag &amp; drop your file here or</p>
                    <p className="text-blue-600 font-semibold">Click to select a file</p>
                    <p className="text-xs text-gray-500 mt-2">PNG, JPG, GIF, or PDF (Max 5MB)</p>
                  </div>
                ) : (
                  <div>
                    {preview ? (
                      <img src={preview} alt="Receipt Preview" className="max-w-full max-h-48 mx-auto rounded" />
                    ) : (
                      <div className="text-red-600 font-bold text-lg py-4">PDF Selected</div>
                    )}
                    <p className="text-sm text-gray-700 mt-2 font-medium">{file.name}</p>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition disabled:opacity-60"
              >
                {submitting ? 'Uploading...' : t('uploadButton', DICT)}
              </button>

              <div className="my-4 text-xs text-gray-500 font-semibold">OR</div>

              <button
                type="button"
                disabled={submitting}
                onClick={handlePayLater}
                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-4 rounded-lg transition disabled:opacity-60"
              >
                {t('payLaterButton', DICT)}
              </button>
            </form>

            <div className="mt-8 flex justify-between max-w-xl mx-auto">
              <Link
                to={`/register/draft/${id}/documents`}
                className="px-6 py-2.5 rounded-full border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 transition"
              >
                Back
              </Link>
              <Link
                to={`/register/draft/${id}/review`}
                className="px-6 py-2.5 rounded-full border border-blue-200 text-blue-700 font-semibold hover:bg-blue-50 transition"
              >
                Go to Review
              </Link>
            </div>
          </div>
        </section>
      </main>
    </WizardLayout>
  );
}
