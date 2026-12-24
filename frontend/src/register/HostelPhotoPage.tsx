import { type ChangeEvent, type FormEvent, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { registerApi, ApiError } from '../api/client';
import { DraftGate, personalOf, type Draft } from './DraftContext';
import WizardLayout, { stepIndex } from './WizardLayout';
import './register.css';

export default function HostelPhotoPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <DraftGate id={id!}>
      {(draft) => {
        if (draft.data?.accommodation?.dormitory !== true) {
          return <Navigate to={`/register/draft/${id}/documents`} replace />;
        }
        return <HostelPhotoForm id={id!} draft={draft} />;
      }}
    </DraftGate>
  );
}

function HostelPhotoForm({ id, draft }: { id: string; draft: Draft }) {
  const navigate = useNavigate();
  const isReturning = draft.kind === 'returning';
  const personal = personalOf(draft);
  const existingHostelPhoto = draft.files?.hostel_photo || '';
  const initialPreview = existingHostelPhoto || draft.files?.photo || draft.data?.student?.photo_url || '';

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>(initialPreview);
  const [photoError, setPhotoError] = useState<string>('');
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setPhotoError('');
    setServerError(null);
    const f = e.target.files?.[0];
    if (!f) return;

    const allowed = ['image/jpeg', 'image/png', 'image/gif'];
    if (!allowed.includes(f.type)) {
      setPhotoError('JPG, PNG, GIF ဖိုင်အမျိုးအစားသာရွေးပါ။');
      e.target.value = '';
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setPhotoError('ဖိုင်ဆိုဒ် 5MB ထက်ကြီးနေပါသည်။');
      e.target.value = '';
      return;
    }

    setFile(f);
    const reader = new FileReader();
    reader.onload = ev => setPreview(String(ev.target?.result ?? ''));
    reader.readAsDataURL(f);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!file) {
      if (existingHostelPhoto) {
        navigate(`/register/draft/${id}/documents`);
        return;
      }
      setPhotoError('ကျေးဇူးပြု၍ ဓာတ်ပုံရွေးချယ်တင်သွင်းပါ။');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('student_photo', file);
      const res = await registerApi.saveHostelPhoto(id, fd);
      navigate(res.step === 'documents' ? `/register/draft/${id}/documents` : `/register/draft/${id}/documents`);
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message || 'Failed to upload photo.');
      } else {
        setServerError('An error occurred. Please try again later.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const seatNo = personal.seat_no || draft.data?.new_data?.current_seat_no || draft.data?.student?.seat_no || '';

  const rows = [
    { label: 'အမည်:', value: personal.student_name_mm || draft.data?.student?.student_name_mm || '' },
    { label: 'ခုံအမှတ်:', value: seatNo },
    { label: 'နိုင်ငံသားစိစစ်ရေးကတ်အမှတ်:', value: personal.student_nrc || draft.data?.student?.student_nrc || '' },
    { label: 'မွေးသက္ကရာဇ်:', value: personal.student_dob || draft.data?.student?.student_dob || '' },
    { label: 'အဖအမည်:', value: personal.father_name_mm || '' },
    { label: 'အမိအမည်:', value: personal.mother_name_mm || '' },
    { label: 'ဆက်သွယ်ရန်လိပ်စာ:', value: personal.student_address || '' },
    { label: 'ဖုန်းနံပါတ်:', value: personal.student_phone || '' },
  ];

  return (
    <WizardLayout currentStep={stepIndex('hostel')} isReturning={isReturning}>
      <div className="rform-body py-8 px-4">
        <div className="max-w-4xl mx-auto bg-white border border-gray-300 shadow-lg rounded-xl p-6 md:p-10">
          {/* Header */}
          <div className="text-center mb-6">
            <h1 className="text-lg font-bold text-gray-900">နည်းပညာတက္ကသိုလ် (ရတနာပုံဆိုက်ဘာစီးတီး)</h1>
            <p className="text-sm text-gray-600 mt-2">
              ကျောင်းအပ်လက်ခံရရှိကြောင်း၊ ကျောင်းသား၏ သတင်းအချက်အလက်များ တင်သွင်းခြင်း
            </p>
          </div>

          {serverError && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg mb-6">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} encType="multipart/form-data">
            {/* Photo Upload/Display */}
            <div className="my-8 flex justify-center">
              <div className="w-48 text-center">
                <div className="w-48 h-56 border rounded-lg overflow-hidden bg-slate-100 flex items-center justify-center mb-2">
                  {preview ? (
                    <img
                      src={preview}
                      alt="Student Photo"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-slate-400 text-sm">No Photo</span>
                  )}
                </div>
                <input
                  type="file"
                  id="hostel-photo-upload"
                  accept="image/jpeg,image/png,image/gif"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => document.getElementById('hostel-photo-upload')?.click()}
                  className="mt-2 w-full bg-gray-200 text-gray-800 text-sm py-2 px-4 rounded-lg hover:bg-gray-300 transition"
                >
                  ဓာတ်ပုံပြောင်းရန်
                </button>
                <p className="text-red-500 text-xs mt-1 min-h-[1rem]">{photoError}</p>
              </div>
            </div>

            {/* Read-only Student Summary */}
            <div className="mt-6 space-y-3">
              {rows.map(r => (
                <div key={r.label} className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                  <span className="text-sm font-medium text-gray-700">{r.label}</span>
                  <input
                    type="text"
                    value={r.value}
                    readOnly
                    className="sm:col-span-2 form-input bg-gray-50 text-gray-700"
                  />
                </div>
              ))}
            </div>

            {/* Declaration */}
            <div className="mt-8 text-center">
              <p className="text-sm text-red-500">
                အထက်ပါ သတင်းအချက်အလက်များသည် မှန်ကန်ကြောင်း ဝန်ခံပါသည်။
              </p>
            </div>

            {/* Navigation Buttons */}
            <div className="nav-buttons mt-8 flex justify-between items-center">
              <Link
                to={`/register/draft/${id}/accommodation`}
                className="nav-button bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-6 rounded-full"
              >
                Back
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="nav-button-next disabled:opacity-60"
              >
                {submitting ? 'Uploading...' : 'Next'}
              </button>
            </div>
          </form>

          <div className="mt-8 flex justify-between items-center text-xs text-gray-500">
            <span>UTYCC/SA/F-18/Rev-0/20-6-2022</span>
          </div>
        </div>
      </div>
    </WizardLayout>
  );
}
