import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import './register.css';

const STEP_LABELS = [
  { my: 'ကိုယ်ရေးအချက်အလက်', en: 'Personal Info' },
  { my: 'ဘာသာရပ်ဦးစားပေး', en: 'Major Preferences' },
  { my: 'နေထိုင်ရေး', en: 'Accommodation' },
  { my: 'လိုအပ်သောစာရွက်စာတမ်းများ', en: 'Documents' },
  { my: 'ငွေပေးချေမှု', en: 'Payment' },
];

/** Map draft.step / current page to a 0-based progress index. */
export function stepIndex(step?: string): number {
  switch (step) {
    case 'personal': return 0;
    case 'preferences': return 1;
    case 'accommodation':
    case 'hostel': return 2;
    case 'documents': return 3;
    case 'payment':
    case 'review': return 4;
    default: return 0;
  }
}

interface WizardLayoutProps {
  children: ReactNode;
  /** Current step index (0-4). Steps before it render as completed. */
  currentStep?: number;
  /** When the draft kind is 'returning', step 2 (preferences) is skipped/merged into major. */
  isReturning?: boolean;
}

export default function WizardLayout({ children, currentStep = 0, isReturning = false }: WizardLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <nav className="wizard-progress" aria-label="Registration progress">
        {STEP_LABELS.map((s, i) => {
          // For returning students the preferences step doesn't exist; fold it into "done".
          const effective = isReturning && i === 1 ? 2 : i;
          const state = currentStep > effective ? 'done' : currentStep === effective ? 'active' : '';
          return (
            <div key={s.en} style={{ display: 'contents' }}>
              {i > 0 && <span className={`wizard-connector ${currentStep > effective - 1 || (isReturning && i === 2) ? 'done' : ''}`} />}
              <span className={`wizard-step ${state}`}>
                <span className="dot">{state === 'done' ? '✓' : i + 1}</span>
                <span className="hidden sm:inline">{s.en}</span>
              </span>
            </div>
          );
        })}
      </nav>
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

/** Shared "session expired / draft not found" panel. */
export function DraftExpired({ onRestart }: { onRestart?: () => void }) {
  return (
    <div className="max-w-md mx-auto my-16 bg-white rounded-2xl shadow-lg p-8 text-center">
      <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
        <svg className="h-7 w-7 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
        </svg>
      </div>
      <h2 className="text-xl font-bold text-gray-800 mb-2">Session Expired</h2>
      <p className="text-gray-600 mb-6">သင့်လျှောက်လွှာ အချိန်ကုန်သွားပါပြီ။ ကျေးဇူးပြု၍ လုပ်ငန်းစဉ်ကို အစမှ ပြန်လည်စတင်ပါ။</p>
      {onRestart ? (
        <button onClick={onRestart} className="px-6 py-3 rounded-full bg-blue-600 text-white font-semibold hover:bg-blue-700 transition">Start Over</button>
      ) : (
        <Link to="/register" className="inline-block px-6 py-3 rounded-full bg-blue-600 text-white font-semibold hover:bg-blue-700 transition">Start Over</Link>
      )}
    </div>
  );
}
