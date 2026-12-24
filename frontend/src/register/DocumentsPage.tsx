import { type ChangeEvent, type FormEvent, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { registerApi, ApiError } from '../api/client';
import { DraftGate, type Draft } from './DraftContext';
import WizardLayout, { stepIndex } from './WizardLayout';
import './register.css';

const GENERAL_DOCS = [
  { key: 'doc_recommendation', label: '(၁) ရပ်ကွက်၊ ရဲစခန်းထောက်ခံစာ (မူရင်း)' },
  { key: 'doc_medical', label: '(၂) ဆေးထောက်ခံစာ (မူရင်း)' },
  { key: 'doc_certificate', label: '(၃) အောင်လက်မှတ် (မူရင်း/မိတ္တူ)' },
  { key: 'doc_grades', label: '(၄) အမှတ်စာရင်း (မူရင်း/မိတ္တူ)' },
  { key: 'doc_household', label: '(၅) အိမ်ထောင်စုဇယား (မူရင်း/မိတ္တူ)' },
] as const;

const NRC_GROUPS = [
  {
    person: 'ကျောင်းသား မှတ်ပုံတင်',
    front: { key: 'doc_student_nrc_front', label: 'မှတ်ပုံတင် (ရှေ့)' },
    back: { key: 'doc_student_nrc_back', label: 'မှတ်ပုံတင် (နောက်)' },
  },
  {
    person: 'အဖေ မှတ်ပုံတင်',
    front: { key: 'doc_father_nrc_front', label: 'မှတ်ပုံတင် (ရှေ့)' },
    back: { key: 'doc_father_nrc_back', label: 'မှတ်ပုံတင် (နောက်)' },
  },
  {
    person: 'အမေ မှတ်ပုံတင်',
    front: { key: 'doc_mother_nrc_front', label: 'မှတ်ပုံတင် (ရှေ့)' },
    back: { key: 'doc_mother_nrc_back', label: 'မှတ်ပုံတင် (နောက်)' },
  },
] as const;

const ALL_DOC_KEYS = [
  ...GENERAL_DOCS.map(d => d.key),
  ...NRC_GROUPS.flatMap(g => [g.front.key, g.back.key]),
];

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_SIZE = 5 * 1024 * 1024;

export default function DocumentsPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <DraftGate id={id!}>
      {(draft) => <DocumentsForm id={id!} draft={draft} />}
    </DraftGate>
  );
}

function DocumentsForm({ id, draft }: { id: string; draft: Draft }) {
  const navigate = useNavigate();
  const isReturning = draft.kind === 'returning';
  const existingFiles = draft.files ?? {};

  const [selectedFiles, setSelectedFiles] = useState<Record<string, File>>({});
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const backUrl = draft.data?.accommodation?.dormitory === true
    ? `/register/draft/${id}/hostel`
    : `/register/draft/${id}/accommodation`;

  const handleFileChange = (key: string) => (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setServerError(null);
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrors(prev => ({ ...prev, [key]: 'Invalid file type. Only JPG, PNG, PDF are allowed.' }));
      e.target.value = '';
      return;
    }
    if (file.size > MAX_SIZE) {
      setErrors(prev => ({ ...prev, [key]: 'File is too large. Maximum size is 5MB.' }));
      e.target.value = '';
      return;
    }

    setErrors(prev => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setSelectedFiles(prev => ({ ...prev, [key]: file }));

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = ev => setPreviews(prev => ({ ...prev, [key]: String(ev.target?.result ?? '') }));
      reader.readAsDataURL(file);
    } else {
      setPreviews(prev => ({ ...prev, [key]: 'PDF' }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const errs: Record<string, string> = {};
    for (const key of ALL_DOC_KEYS) {
      if (!selectedFiles[key] && !existingFiles[key]) {
        errs[key] = 'This document is required.';
      }
    }
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(selectedFiles).forEach(([k, f]) => {
        fd.append(k, f);
      });
      await registerApi.saveDocuments(id, fd);
      navigate(`/register/draft/${id}/payment-guide`);
    } catch (err) {
      if (err instanceof ApiError) {
        const map = err.data?.errors as Record<string, string> | undefined;
        if (map && Object.keys(map).length) {
          const translated: Record<string, string> = {};
          Object.keys(map).forEach(k => { translated[k] = 'This document is required.'; });
          setErrors(translated);
        } else {
          setServerError(err.message || 'All 11 documents are required.');
        }
      } else {
        setServerError('An error occurred. Please try again later.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const renderUploadSlot = (key: string, label: string) => {
    const picked = selectedFiles[key];
    const savedPath = existingFiles[key];
    const localPreview = previews[key];
    const isPdf = picked
      ? picked.type === 'application/pdf'
      : savedPath?.toLowerCase().endsWith('.pdf');
    const imgSrc = localPreview && localPreview !== 'PDF' ? localPreview : (!isPdf ? savedPath : '');
    const fileName = picked
      ? picked.name
      : savedPath
        ? savedPath.split('/').pop() || 'Uploaded'
        : 'No file chosen';

    return (
      <div className="flex-1">
        <label className="block text-md font-semibold text-gray-700 mb-2">{label}</label>
        <div className="flex items-center space-x-4">
          <div className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-md flex items-center justify-center bg-white overflow-hidden flex-shrink-0">
            {isPdf ? (
              <span className="text-red-500 font-bold text-lg">PDF</span>
            ) : imgSrc ? (
              <img src={imgSrc} alt={label} className="h-full w-full object-cover" />
            ) : (
              <span className="text-gray-400 text-xs text-center px-1">Image/PDF Preview</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <label
              htmlFor={key}
              className="inline-block cursor-pointer bg-white text-blue-600 font-semibold px-4 py-2 rounded-md border border-blue-600 hover:bg-blue-50 transition text-sm"
            >
              Choose File
            </label>
            <input
              type="file"
              id={key}
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={handleFileChange(key)}
              className="hidden"
            />
            <span className="block sm:inline text-gray-500 text-sm sm:ml-3 mt-1 sm:mt-0 truncate">
              {fileName}
            </span>
          </div>
        </div>
        {errors[key] && <p className="text-red-500 text-sm mt-2">{errors[key]}</p>}
      </div>
    );
  };

  return (
    <WizardLayout currentStep={stepIndex('documents')} isReturning={isReturning}>
      <div className="rform-body py-8 px-4">
        <div className="w-full max-w-3xl mx-auto">
          <form onSubmit={handleSubmit} encType="multipart/form-data">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 sm:p-8">
              <div className="text-center mb-8">
                <img src="/Img/logo/utycc_logo.png" alt="UTYCC Logo" className="mx-auto w-16 h-16 mb-4 object-contain" />
                <h1 className="text-2xl font-bold text-gray-800">လိုအပ်သော စာရွက်စာတမ်းများ Upload တင်ရန်</h1>
                <p className="text-gray-500 mt-2">
                  ကျောင်းအပ်လက်ခံရန် အောက်ပါစာရွက်စာတမ်းများအား တစ်ခုချင်းစီ upload တင်ပေးပါ။
                </p>
              </div>

              {serverError && (
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg mb-6">
                  {serverError}
                </div>
              )}

              <div className="space-y-6">
                {GENERAL_DOCS.map(doc => (
                  <div key={doc.key} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    {renderUploadSlot(doc.key, doc.label)}
                  </div>
                ))}

                {NRC_GROUPS.map(group => (
                  <div key={group.person} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">{group.person}</h3>
                    <div className="flex flex-col md:flex-row md:space-x-6 space-y-6 md:space-y-0">
                      {renderUploadSlot(group.front.key, group.front.label)}
                      {renderUploadSlot(group.back.key, group.back.label)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex justify-between items-center">
                <Link
                  to={backUrl}
                  className="px-8 py-3 rounded-full bg-white text-gray-700 border border-gray-300 font-semibold hover:bg-gray-50 transition"
                >
                  Back
                </Link>
                <button
                  type="submit"
                  disabled={submitting}
                  className="nav-button-next disabled:opacity-60"
                >
                  {submitting ? 'Uploading...' : 'Next Step'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </WizardLayout>
  );
}
