import { useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';

const DICT = {
  dataprotection_title: { my: 'ဒေတာကာကွယ်ရေး မူဝါဒ', en: 'Data Protection Policy' },
  dataprotection_intro: { my: 'နည်းပညာတက္ကသိုလ် (ရတနာပုံဆိုက်ဘာစီးတီး) သည် သင့်ကိုယ်ပိုင် ကိုယ်ရေးအချက်အလက်များ၏ ကိုယ်ရေးကိုယ်တာနှင့် လုံခြုံရေးကို ကာကွယ်ရန် ကတိပြုပါသည်။ ဤမူဝါဒသည် သင့်အချက်အလက်များကို ကိုင်တွယ်မည့် ကျွန်ုပ်တို့၏ စည်းမျဉ်းများအပြင် သင်၏ အချက်အလက်များနှင့် ပတ်သက်၍ သင့်အခွင့်အရေးများကိုပါ ဖော်ပြထားပါသည်။', en: 'The University of Technology (Yatanarpon Cyber City) is committed to protecting the privacy and security of your personal data. This policy outlines our principles for handling your information and your rights concerning your data.' },
  section_principles_title: { my: '၁။ အဓိက ဒေတာကာကွယ်ရေး အခြေခံမူများ', en: '1. Key Data Protection Principles' },
  section_principles_intro: { my: 'သင်၏ ကိုယ်ရေးကိုယ်တာအချက်အလက်များကို ဆောင်ရွက်ရာတွင် အောက်ဖော်ပြပါ အခြေခံမူများကို ကျွန်ုပ်တို့လိုက်နာသည်-', en: 'We adhere to the following core principles when processing your personal data:' },
  principles_legality_section: { my: '၁.၁။ ဥပဒေနှင့်ညီမှု၊ တရားမျှတမှု နှင့် ပွင့်လင်းမြင်သာမှု', en: '1.1. Lawfulness, Fairness, and Transparency' },
  legality_description: { my: 'သင့်အချက်အလက်များကို တရားဝင် တရားမျှတပြီး ပြတ်သားစွာ ဆောင်ရွက်ပါသည်။ ကျွန်ုပ်တို့သည် အချက်အလက်များကို အဘယ်ကြောင့် စုဆောင်းထားကြောင်း၊ ဘာကြောင့် စုဆောင်းထားကြောင်း နှင့် ၎င်းတို့ကို ဘယ်လိုအသုံးပြုမည်ကို သင့်အား အသိပေးပါမည်။', en: 'Your data is processed in a lawful, fair, and transparent manner. We will inform you about what data we are collecting, why, and how it will be used.' },
  principles_purpose_section: { my: '၁.၂။ ရည်ရွယ်ချက် ကန့်သတ်ချက်', en: '1.2. Purpose Limitation' },
  purpose_description: { my: 'ကျွန်ုပ်တို့သည် သင့်အချက်အလက်များကို တက္ကသိုလ်ကျောင်းသား/သူအဖြစ် မှတ်ပုံတင်ခြင်းနှင့် သင်တန်းဆိုင်ရာ လေ့လာမှုများနှင့် သက်ဆိုင်သော တိကျပြတ်သားပြီး တရားဝင်သော ရည်ရွယ်ချက်များအတွက်သာ စုဆောင်းပါသည်။ သင်၏ သဘောတူညီချက်မရှိဘဲ အချက်အလက်များကို အခြားရည်ရွယ်ချက်များအတွက် အသုံးပြုမည် မဟုတ်ပါ။', en: 'We collect your data only for specific, explicit, and legitimate purposes related to your university registration and studies. Your data will not be used for any other purposes without your consent.' },
  principles_minimisation_section: { my: '၁.၃။ ဒေတာလျှော့ချခြင်း', en: '1.3. Data Minimisation' },
  minimisation_description: { my: 'ကျွန်ုပ်တို့သည် အထက်ဖော်ပြပါ ရည်ရွယ်ချက်အတွက် လိုအပ်ပြီး သက်ဆိုင်သော အချက်အလက်များကိုသာ စုဆောင်းပါသည်။ မလိုအပ်သော အချက်အလက်များကို စုဆောင်းခြင်း မပြုပါ။', en: 'We only collect data that is necessary and relevant for the stated purpose. We avoid collecting excessive information.' },
  principles_accuracy_section: { my: '၁.၄။ တိကျမှု', en: '1.4. Accuracy' },
  accuracy_description: { my: 'ကျွန်ုပ်တို့သည် သင့်ကိုယ်ရေးကိုယ်တာအချက်အလက်များကို တိကျမှန်ကန်မှုရှိစေရန်၊ လိုအပ်လျှင် နောက်ဆုံးအခြေအနေအတိုင်း ထိန်းသိမ်းထားစေရန် စီမံချက်အားလုံးကို လုပ်ဆောင်ပါသည်။ အကယ်၍ သင့်အချက်အလက်များ မှားနေပါက ပြန်လည်ပြင်ဆင်ရန် တောင်းဆိုခွင့်ရှိပါသည်။', en: 'We take all reasonable steps to ensure your personal data is accurate and, where necessary, kept up to date. You have the right to request a correction if your data is inaccurate.' },
  principles_storage_section: { my: '၁.၅။ သိုလှောင်မှု ကန့်သတ်ချက်', en: '1.5. Storage Limitation' },
  storage_description: { my: 'ကျွန်ုပ်တို့သည် သင့်အချက်အလက်များကို စုဆောင်းခဲ့သည့် ရည်ရွယ်ချက်များအတွက်သာ လိုအပ်သည့် ကာလအတွင်း သိမ်းဆည်းထားပါသည်။ ၎င်းကာလပြီးဆုံးလျှင် ဒေတာကို လုံခြုံစွာ ဖျက်သိမ်းမည် သို့မဟုတ် အမည်မဖော်နိုင်အောင် ပြင်ဆင်ထားမည် ဖြစ်ပါသည်။', en: 'Your data is stored for no longer than is necessary. Once no longer needed, it will be securely deleted or anonymized.' },
  section_your_rights_title: { my: '၂။ သင့်အခွင့်အရေးများ', en: '2. Your Rights' },
  section_your_rights_intro: { my: 'ကျောင်းသားတစ်ဦးအနေဖြင့် သင့်ကိုယ်ရေးကိုယ်တာအချက်အလက်များနှင့် ပတ်သက်၍ အောက်ပါအခွင့်အရေးများကို ရရှိပါမည်။', en: 'As a student, you have the following rights regarding your personal data:' },
  rights_access_section: { my: '၂.၁။ ဝင်ရောက်ခွင့်ရပိုင်ခွင့်', en: '2.1. Right to Access' },
  rights_access_P: { my: 'ကျွန်ုပ်တို့ထံတွင် သိမ်းဆည်းထားသည့် သင့်ကိုယ်ရေးကိုယ်တာအချက်အလက်များကို ကူးယူရန် တောင်းဆိုခွင့် ရှိပါသည်။', en: 'You have the right to request a copy of the personal data we hold about you.' },
  rights_rectification_section: { my: '၂.၂။ ပြုပြင်ပိုင်ခွင့်', en: '2.2. Right to Rectification' },
  rights_rectification_P: { my: 'သင့်ကိုယ်ရေးကိုယ်တာအချက်အလက်များ မှားနေခြင်း သို့မဟုတ် မပြည့်စုံခြင်းရှိပါက ၎င်းတို့ကို ပြန်လည်ပြင်ဆင်ခွင့် ရှိပါသည်။', en: 'You have the right to have any inaccurate or incomplete data corrected.' },
  rights_erasure_section: { my: '၂.၃။ ဖျက်ပိုင်ခွင့် (မေ့လျော့ခံပိုင်ခွင့်)', en: '2.3. Right to Erasure (Right to be Forgotten)' },
  rights_erasure_P: { my: 'ကျွန်ုပ်တို့သည် သင့်ကိုယ်ရေးကိုယ်တာအချက်အလက်များကို ဆက်လက်အသုံးပြုရန် တရားဝင်အကြောင်းမရှိပါက ထိုအချက်အလက်များကို ဖျက်ရန် တောင်းဆိုနိုင်ပါသည်။', en: 'You may request the deletion of your personal data where there is no legitimate reason for us to continue processing it.' },
  rights_objection_section: { my: '၂.၄။ ကန့်ကွက်ပိုင်ခွင့်', en: '2.4. Right to Object' },
  rights_objection_P: { my: 'အချို့အခြေအနေများတွင် သင့်ကိုယ်ရေးကိုယ်တာအချက်အလက်များ စီမံခန့်ခွဲခြင်းကို ကန့်ကွက်ခွင့် ရှိပါသည်။', en: 'You have the right to object to the processing of your personal data in certain circumstances.' },
};

const PRINCIPLES = [
  { icon: 'fas fa-balance-scale', titleKey: 'principles_legality_section', descKey: 'legality_description' },
  { icon: 'fas fa-bullseye', titleKey: 'principles_purpose_section', descKey: 'purpose_description' },
  { icon: 'fas fa-compress-arrows-alt', titleKey: 'principles_minimisation_section', descKey: 'minimisation_description' },
  { icon: 'fas fa-check-circle', titleKey: 'principles_accuracy_section', descKey: 'accuracy_description' },
  { icon: 'fas fa-hourglass-end', titleKey: 'principles_storage_section', descKey: 'storage_description' },
] as const;

const RIGHTS = [
  { icon: 'fas fa-eye', titleKey: 'rights_access_section', descKey: 'rights_access_P' },
  { icon: 'fas fa-pencil-alt', titleKey: 'rights_rectification_section', descKey: 'rights_rectification_P' },
  { icon: 'fas fa-trash-alt', titleKey: 'rights_erasure_section', descKey: 'rights_erasure_P' },
  { icon: 'fas fa-hand-paper', titleKey: 'rights_objection_section', descKey: 'rights_objection_P' },
] as const;

const PAGE_CSS = `
  .animate-on-scroll {
    opacity: 0;
    transform: translateY(30px);
    transition: opacity 0.8s ease, transform 0.8s ease;
  }

  .animate-on-scroll.is-visible {
    opacity: 1;
    transform: none;
  }

  .policy-card {
    transition: transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out;
  }

  .policy-card.animate-on-scroll {
    transition: opacity 0.8s ease, transform 0.8s ease, box-shadow 0.3s ease-in-out;
  }

  .policy-card:hover {
    transform: translateY(-8px);
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  }

  .hero-icon {
    position: absolute;
    right: 10%;
    top: 50%;
    transform: translateY(-50%);
    font-size: 12rem;
    opacity: 0.05;
    color: #1e3a8a;
    z-index: 1;
    pointer-events: none;
  }
`;

export default function DataProtectionPage() {
  const { t } = useLanguage();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    const existed = Boolean(meta);
    const previousContent = meta?.getAttribute('content') ?? null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', 'noindex, nofollow');

    return () => {
      if (existed && meta) {
        if (previousContent === null) meta.removeAttribute('content');
        else meta.setAttribute('content', previousContent);
      } else {
        meta?.remove();
      }
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const elements = root.querySelectorAll('.animate-on-scroll');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    elements.forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={rootRef} className="bg-gray-100">
      <style>{PAGE_CSS}</style>
      <main className="container mx-auto px-6 py-12">
        <div className="relative bg-white p-8 md:p-12 rounded-lg shadow-lg mb-12 overflow-hidden animate-section animate-on-scroll">
          <i className="fas fa-shield-alt hero-icon" />
          <div className="relative z-10">
            <h1 className="text-3xl md:text-5xl font-bold text-blue-900 mb-4 animate-title animate-on-scroll">{t('dataprotection_title', DICT)}</h1>
            <p className="text-gray-600 max-w-3xl text-lg animate-fade animate-on-scroll">{t('dataprotection_intro', DICT)}</p>
          </div>
        </div>

        <section className="mb-16 animate-section animate-on-scroll">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-semibold text-blue-800 animate-title animate-on-scroll">{t('section_principles_title', DICT)}</h2>
            <p className="text-gray-700 mt-2 max-w-2xl mx-auto animate-fade animate-on-scroll">{t('section_principles_intro', DICT)}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {PRINCIPLES.map(item => (
              <div key={item.titleKey} className="policy-card bg-white p-6 rounded-lg shadow-md text-center animate-on-scroll">
                <i className={`${item.icon} text-4xl text-blue-500 mb-4`} />
                <h3 className="font-bold text-lg mb-2 text-blue-900">{t(item.titleKey, DICT)}</h3>
                <p className="text-gray-600 text-sm">{t(item.descKey, DICT)}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="animate-section animate-on-scroll">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-semibold text-blue-800 animate-title animate-on-scroll">{t('section_your_rights_title', DICT)}</h2>
            <p className="text-gray-700 mt-2 max-w-2xl mx-auto animate-fade animate-on-scroll">{t('section_your_rights_intro', DICT)}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {RIGHTS.map(item => (
              <div key={item.titleKey} className="policy-card bg-white p-6 rounded-lg shadow-md text-center animate-on-scroll">
                <i className={`${item.icon} text-4xl text-blue-500 mb-4`} />
                <h3 className="font-bold text-lg mb-2 text-blue-900">{t(item.titleKey, DICT)}</h3>
                <p className="text-gray-600 text-sm">{t(item.descKey, DICT)}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
