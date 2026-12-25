import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { registerApi, ApiError } from '../api/client';
import { DraftGate, personalOf, useDraft, type Draft } from './DraftContext';
import WizardLayout, { stepIndex } from './WizardLayout';
import './register.css';

const DOCUMENT_FIELDS = [
  'doc_recommendation',
  'doc_medical',
  'doc_certificate',
  'doc_grades',
  'doc_household',
  'doc_student_nrc_front',
  'doc_student_nrc_back',
  'doc_father_nrc_front',
  'doc_father_nrc_back',
  'doc_mother_nrc_front',
  'doc_mother_nrc_back',
];

export default function ReviewPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <DraftGate id={id!}>
      {(draft) => <ReviewInner id={id!} draft={draft} />}
    </DraftGate>
  );
}

interface ModalState {
  type: 'success' | 'error';
  title: string;
  message: string;
  buttonText: string;
  redirectTo?: string;
}

function ReviewInner({ id, draft }: { id: string; draft: Draft }) {
  const navigate = useNavigate();
  const { reload } = useDraft();
  const isReturning = draft.kind === 'returning';
  const personal = personalOf(draft);
  const files = draft.files ?? {};
  const data = draft.data ?? {};

  const [paymentExpanded, setPaymentExpanded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modal, setModal] = useState<ModalState | null>(null);

  const hasPersonal = Boolean(personal.student_name_en || personal.student_name_mm);
  const hasPrefs = isReturning || (Array.isArray(data.preferences) && data.preferences.length === 5);
  const hasAccommodation = data.accommodation !== undefined && data.accommodation !== null;
  const allDocumentsUploaded = DOCUMENT_FIELDS.every(f => Boolean(files[f]));
  const paymentChoice: string | undefined = data.payment_choice;
  const isReceiptSubmitted = paymentChoice === 'submitted' || paymentChoice === 'paid';
  const paymentChoiceMade = isReceiptSubmitted || paymentChoice === 'later';

  const handlePayLater = async () => {
    try {
      await registerApi.setPaymentChoice(id, 'later');
      setPaymentExpanded(false);
      reload();
    } catch (err) {
      setModal({
        type: 'error',
        title: 'Error',
        message: err instanceof ApiError ? err.message : 'Failed to update payment option.',
        buttonText: 'OK',
      });
    }
  };

  const handleSubmit = async () => {
    if (!allDocumentsUploaded) {
      setModal({
        type: 'error',
        title: 'Missing Documents',
        message: 'Please upload all 11 required documents before submitting.',
        buttonText: 'Go to Uploads',
        redirectTo: `/register/draft/${id}/documents`,
      });
      return;
    }
    if (!paymentChoiceMade) {
      setModal({
        type: 'error',
        title: 'Payment Option Required',
        message: 'Please select a payment option in Step 5 before submitting.',
        buttonText: 'OK',
      });
      return;
    }

    setSubmitting(true);
    try {
      await registerApi.submit(id);
      const studentEmail = personal.student_email || data.student?.student_email || 'your email';
      setModal({
        type: 'success',
        title: 'Success',
        message: `သင်၏ကျောင်းဝင်ခွင့်လျှောက်လွှာကို အောင်မြင်စွာလက်ခံရရှိပါသည်။သင့်အချက်အလက်များအားစစ်ဆေးပြီးပါက ${studentEmail} သို့ပြန်လည်အကြောင်းကြားပေးပါမည်။`,
        buttonText: 'Go to Homepage',
        redirectTo: '/',
      });
    } catch (err) {
      setModal({
        type: 'error',
        title: 'Submission Failed',
        message: err instanceof ApiError ? err.message : 'Could not save data due to a system error. Please try again later.',
        buttonText: 'OK',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const checkIcon = (
    <div className="w-12 h-12 mb-3 flex items-center justify-center rounded-full bg-green-100 text-green-600">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </div>
  );

  const crossIcon = (
    <div className="w-12 h-12 mb-3 flex items-center justify-center rounded-full bg-red-100 text-red-600">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </svg>
    </div>
  );

  return (
    <WizardLayout currentStep={stepIndex('review')} isReturning={isReturning}>
      <div className="p-4 py-10 bg-gray-50 min-h-[calc(100vh-12rem)]">
        <div className="w-full max-w-5xl mx-auto bg-white rounded-3xl shadow-2xl py-10 px-6 md:px-12 space-y-8">
          <div className="text-center space-y-2 mb-6">
            <img src="/Img/logo/utycc_logo.png" alt="UTYCC Logo" className="mx-auto w-20 h-20 object-contain" />
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-800">Final Submission</h2>
            <p className="text-gray-500">Please review your details carefully.</p>
          </div>

          {/* 5 Step Status Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-6">
            <Link
              to={`/register/draft/${id}/personal`}
              className="bg-gray-50 p-6 rounded-xl flex flex-col items-center justify-center shadow-md border border-gray-200 hover:border-indigo-400 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg"
            >
              {hasPersonal ? checkIcon : crossIcon}
              <p className="text-xs font-medium text-gray-400 mb-1">Step 1</p>
              <p className="font-semibold text-lg text-gray-700 text-center h-14 flex items-center justify-center">
                Personal Information
              </p>
            </Link>

            {!isReturning ? (
              <Link
                to={`/register/draft/${id}/preferences`}
                className="bg-gray-50 p-6 rounded-xl flex flex-col items-center justify-center shadow-md border border-gray-200 hover:border-indigo-400 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg"
              >
                {hasPrefs ? checkIcon : crossIcon}
                <p className="text-xs font-medium text-gray-400 mb-1">Step 2</p>
                <p className="font-semibold text-lg text-gray-700 text-center h-14 flex items-center justify-center">
                  Major Preferences
                </p>
              </Link>
            ) : (
              <div className="bg-gray-100 p-6 rounded-xl flex flex-col items-center justify-center shadow-inner border border-gray-200">
                {checkIcon}
                <p className="text-xs font-medium text-gray-400 mb-1">Step 2</p>
                <p className="font-semibold text-lg text-gray-700 text-center h-14 flex items-center justify-center">
                  Major ({data.new_data?.major || '-'})
                </p>
              </div>
            )}

            <Link
              to={`/register/draft/${id}/accommodation`}
              className="bg-gray-50 p-6 rounded-xl flex flex-col items-center justify-center shadow-md border border-gray-200 hover:border-indigo-400 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg"
            >
              {hasAccommodation ? checkIcon : crossIcon}
              <p className="text-xs font-medium text-gray-400 mb-1">Step 3</p>
              <p className="font-semibold text-lg text-gray-700 text-center h-14 flex items-center justify-center">
                Accommodation
              </p>
            </Link>

            <Link
              to={`/register/draft/${id}/documents`}
              className={`bg-gray-50 p-6 rounded-xl flex flex-col items-center justify-center shadow-md border border-gray-200 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg ${
                allDocumentsUploaded ? 'hover:border-indigo-400' : 'hover:border-red-400'
              }`}
            >
              {allDocumentsUploaded ? checkIcon : crossIcon}
              <p className="text-xs font-medium text-gray-400 mb-1">Step 4</p>
              <p className="font-semibold text-lg text-gray-700 text-center h-14 flex items-center justify-center">
                Required Documents
              </p>
            </Link>

            <div
              onClick={() => setPaymentExpanded(v => !v)}
              className="bg-gray-50 p-6 rounded-xl flex flex-col items-center justify-center shadow-md border border-gray-200 min-h-[180px] cursor-pointer hover:border-indigo-400 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg"
            >
              {!paymentExpanded ? (
                <div className="text-center flex-grow flex flex-col items-center justify-center">
                  {paymentChoiceMade ? checkIcon : crossIcon}
                  <p className="text-xs font-medium text-gray-400 mb-1">Step 5</p>
                  <p className="font-semibold text-lg text-gray-700 text-center h-14 flex items-center justify-center">
                    {isReceiptSubmitted
                      ? 'Receipt Submitted'
                      : paymentChoice === 'later'
                        ? 'Pay on Arrival'
                        : 'Payment'}
                  </p>
                </div>
              ) : (
                <div className="w-full text-center" onClick={e => e.stopPropagation()}>
                  <p className="font-semibold text-base text-gray-700 mb-3">Choose Payment</p>
                  <Link
                    to={`/register/draft/${id}/payment-guide`}
                    className="block w-full px-3 py-2 text-sm font-medium text-indigo-600 bg-indigo-100 rounded-lg hover:bg-indigo-200 transition-colors"
                  >
                    Pay Now
                  </Link>
                  <div className="my-1.5 text-xs text-gray-500">OR</div>
                  <button
                    type="button"
                    onClick={handlePayLater}
                    className="block w-full px-3 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Pay on Arrival
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Your Details Summary */}
          <div className="border-t border-gray-200 pt-8 mt-8 space-y-6">
            <h3 className="text-2xl font-bold text-gray-800 text-center">Your Details</h3>

            <div className="bg-gray-50 p-4 sm:p-6 rounded-xl border border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-semibold text-lg text-gray-700">Personal Information</h4>
                <Link to={`/register/draft/${id}/personal`} className="text-sm font-semibold text-indigo-600 hover:underline">
                  Edit
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm text-gray-600">
                <p><strong>Name (EN):</strong> {personal.student_name_en || 'N/A'}</p>
                <p><strong>Email:</strong> {personal.student_email || 'N/A'}</p>
                <p><strong>Seat No:</strong> {personal.seat_no || data.new_data?.current_seat_no || 'N/A'}</p>
                <p><strong>Phone:</strong> {personal.student_phone || 'N/A'}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {!isReturning && (
                <div className="bg-gray-50 p-4 sm:p-6 rounded-xl border border-gray-200">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-semibold text-lg text-gray-700">Major Preferences</h4>
                    <Link to={`/register/draft/${id}/preferences`} className="text-sm font-semibold text-indigo-600 hover:underline">
                      Edit
                    </Link>
                  </div>
                  <ul className="list-decimal list-inside text-gray-600 space-y-1 text-sm">
                    {Array.isArray(data.preferences) && data.preferences.length > 0 ? (
                      data.preferences.map((pref: string, idx: number) => (
                        <li key={idx}>{pref}</li>
                      ))
                    ) : (
                      <li>No preferences selected.</li>
                    )}
                  </ul>
                </div>
              )}

              <div className="bg-gray-50 p-4 sm:p-6 rounded-xl border border-gray-200">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-semibold text-lg text-gray-700">Accommodation</h4>
                  <Link to={`/register/draft/${id}/accommodation`} className="text-sm font-semibold text-indigo-600 hover:underline">
                    Edit
                  </Link>
                </div>
                <p className="text-gray-600 text-sm">
                  {hasAccommodation
                    ? data.accommodation.dormitory
                      ? 'Applying for dormitory'
                      : 'Not applying for dormitory'
                    : 'No selection made.'}
                </p>
              </div>

              <div className="bg-gray-50 p-4 sm:p-6 rounded-xl border border-gray-200 md:col-span-2">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-semibold text-lg text-gray-700">Payment Status</h4>
                  <Link to={`/register/draft/${id}/payment-guide`} className="text-sm font-semibold text-indigo-600 hover:underline">
                    Edit
                  </Link>
                </div>
                <p className="text-gray-600 text-sm">
                  {isReceiptSubmitted && (
                    <>
                      Payment receipt has been submitted for verification.
                      {files.payment_receipt && (
                        <a
                          href={files.payment_receipt}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm font-semibold text-indigo-600 hover:underline ml-2"
                        >
                          View Receipt
                        </a>
                      )}
                    </>
                  )}
                  {paymentChoice === 'later' && 'You have chosen to pay on arrival.'}
                  {!paymentChoiceMade && 'No payment option selected.'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4">
            <Link
              to={`/register/draft/${id}/payment-guide`}
              className="w-full sm:w-auto px-6 py-3 rounded-full border border-gray-300 font-medium text-gray-700 hover:bg-gray-50 transition-colors text-center shadow-sm"
            >
              Back
            </Link>
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className={`w-full sm:w-auto px-8 py-3 rounded-full text-white font-semibold transition-transform transform shadow-md ${
                !allDocumentsUploaded || !paymentChoiceMade
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 hover:scale-105'
              }`}
            >
              {submitting
                ? 'Submitting...'
                : !allDocumentsUploaded
                  ? 'Documents Incomplete'
                  : !paymentChoiceMade
                    ? 'Select Payment'
                    : 'Submit'}
            </button>
          </div>
        </div>
      </div>

      {/* Result Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-8 text-center">
            <div
              className={`mx-auto flex items-center justify-center h-20 w-20 rounded-full mb-6 ${
                modal.type === 'success' ? 'bg-green-100' : 'bg-red-100'
              }`}
            >
              {modal.type === 'success' ? (
                <svg className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="h-10 w-10 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">{modal.title}</h3>
            <p className="text-gray-600 mb-8">{modal.message}</p>
            <button
              type="button"
              onClick={() => {
                const target = modal.redirectTo;
                setModal(null);
                if (target) navigate(target);
              }}
              className={`w-full px-6 py-3 rounded-full text-white font-semibold transition-transform transform hover:scale-105 shadow-md ${
                modal.type === 'success' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {modal.buttonText}
            </button>
          </div>
        </div>
      )}
    </WizardLayout>
  );
}
