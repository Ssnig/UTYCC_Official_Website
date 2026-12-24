import { type FormEvent, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { registerApi, ApiError } from '../api/client';
import { DraftGate, type Draft } from './DraftContext';
import WizardLayout, { stepIndex } from './WizardLayout';
import './register.css';

export default function AccommodationPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <DraftGate id={id!}>
      {(draft) => <AccommodationForm id={id!} draft={draft} />}
    </DraftGate>
  );
}

function AccommodationForm({ id, draft }: { id: string; draft: Draft }) {
  const navigate = useNavigate();
  const isReturning = draft.kind === 'returning';

  const [dormitory, setDormitory] = useState<string>(() => {
    const d = draft.data?.accommodation?.dormitory;
    if (d === true) return '1';
    if (d === false) return '0';
    return '';
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const backUrl = isReturning
    ? `/register/draft/${id}/personal`
    : `/register/draft/${id}/preferences`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!['0', '1'].includes(dormitory)) {
      setError('Please select an accommodation preference.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await registerApi.saveAccommodation(id, dormitory);
      navigate(
        res.step === 'hostel'
          ? `/register/draft/${id}/hostel`
          : `/register/draft/${id}/documents`
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message || 'Please select an option.');
      } else {
        setError('An error occurred. Please try again later.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <WizardLayout currentStep={stepIndex('accommodation')} isReturning={isReturning}>
      <div className="min-h-[calc(100vh-12rem)] bg-gradient-to-br from-slate-50 to-slate-200 flex items-center justify-center p-4">
        <div className="bg-white border border-gray-200 rounded-xl shadow-md p-6 sm:p-10 w-full max-w-2xl">
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-5 bg-blue-500 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/30">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
              Choose Your Accommodation
            </h1>
            <p className="text-base sm:text-lg text-gray-500">
              နေထိုင်ရေးအစီအစဉ် ရွေးချယ်ပါ
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              {/* Option 1: Apply for dormitory */}
              <button
                type="button"
                onClick={() => { setDormitory('1'); setError(null); }}
                className={`w-full text-left p-5 rounded-xl border-2 transition-all flex items-center gap-4 ${
                  dormitory === '1'
                    ? 'border-blue-500 bg-blue-50 shadow-sm'
                    : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-slate-50'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                    dormitory === '1' ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300'
                  }`}
                >
                  {dormitory === '1' && (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <svg className="w-8 h-8 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                <div>
                  <div className="font-semibold text-gray-900">ကျောင်းအတွင်းဆောင်လျှောက်ထားလိုသူများ</div>
                  <div className="text-sm text-gray-500">Students applying for dormitory accommodation</div>
                </div>
              </button>

              {/* Option 2: Not applying */}
              <button
                type="button"
                onClick={() => { setDormitory('0'); setError(null); }}
                className={`w-full text-left p-5 rounded-xl border-2 transition-all flex items-center gap-4 ${
                  dormitory === '0'
                    ? 'border-blue-500 bg-blue-50 shadow-sm'
                    : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-slate-50'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                    dormitory === '0' ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300'
                  }`}
                >
                  {dormitory === '0' && (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <svg className="w-8 h-8 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <div>
                  <div className="font-semibold text-gray-900">ကျောင်းအတွင်းဆောင်မလျှောက်လိုသူများ</div>
                  <div className="text-sm text-gray-500">Students not applying for dormitory accommodation</div>
                </div>
              </button>
            </div>

            <div className="p-4 bg-amber-50 border-l-4 border-amber-400 text-amber-800 rounded-r-lg text-sm">
              <p>မန္တလေးတိုင်းဒေသကြီးအတွင်းမှ ကျောင်းသား/ကျောင်းသူများအား ကျောင်းအတွင်းဆောင်ပေးမည်မဟုတ်ပါ</p>
            </div>

            {error && (
              <div className="text-center text-red-600 text-sm font-medium">{error}</div>
            )}

            <div className="flex justify-between items-center pt-2">
              <Link
                to={backUrl}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 transition"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back
              </Link>

              <button
                type="submit"
                disabled={!dormitory || submitting}
                className="inline-flex items-center gap-2 nav-button-next disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Saving...' : 'Next'}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </form>
        </div>
      </div>
    </WizardLayout>
  );
}
