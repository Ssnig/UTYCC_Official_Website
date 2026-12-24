import { useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';

const DICT = {
  terms_policies_title: { my: 'စည်းမျဉ်းများနှင့် မူဝါဒများ', en: 'Terms & Policies' },
  terms_policies_intro: { my: 'နည်းပညာတက္ကသိုလ် (ရတနာပုံဆိုက်ဘာစီးတီး) ၏ ကျောင်းသားမှတ်ပုံတင် ဝက်ဘ်ဆိုဒ်မှ ကြိုဆိုပါသည်။ ဤဝက်ဘ်ဆိုဒ်ကို ဝင်ရောက်အသုံးပြုပါက အောက်ဖော်ပြပါ စည်းမျဉ်းများနှင့် မူဝါဒများကို လိုက်နာရန် သဘောတူရပါမည်။ ကျေးဇူးပြု၍ သေချာဖတ်ရှုပါ။', en: 'Welcome to the UTYCC Student Registration Website. By accessing and using this website, you agree to comply with and be bound by the following terms and policies. Please read them carefully.' },
  section_terms_title: { my: '၁။ စည်းမျဉ်းစည်းကမ်းများ', en: '1. Terms and Conditions' },
  terms_account_section: { my: 'သုံးစွဲသူအကောင့်', en: 'User Accounts' },
  account_eligible: { my: 'သင်တန်းများကို စာရင်းသွင်းရန်အတွက် အကောင့်တစ်ခုဖန်တီးရပါမည်။ ဤဝန်ဆောင်မှုကို အသုံးပြုရန်အတွက် သင်သည် UTYCC တွင် လက်ရှိတက်ရောက်နေသော ကျောင်းသားတစ်ဦးဖြစ်ရပါမည်။', en: 'To register for courses, you must create an account. You must be a currently enrolled student at UTYCC to be eligible.' },
  terms_intellectual_section: { my: 'ဉာဏပစ္စည်းမူပိုင်ခွင့်', en: 'Intellectual Property' },
  intellectual_property: { my: 'ဤဆိုက်ရှိ အကြောင်းအရာအားလုံးသည် UTYCC ၏ ပိုင်ဆိုင်မှုဖြစ်သည်။ စာဖြင့်ရေးသားခွင့်ပြုချက်မရှိဘဲ မည်သည့်အကြောင်းအရာကိုမဆို ပြန်လည်ထုတ်လုပ်ခြင်း သို့မဟုတ် ဖြန့်ဝေခြင်းမပြုရပါ။', en: 'All content on this site is the property of UTYCC. You may not reproduce or distribute any content without written permission.' },
  terms_conduct_section: { my: 'တားမြစ်ထားသော အပြုအမူ', en: 'Prohibited Conduct' },
  prohibit_act: { my: 'ဤဝဘ်ဆိုဒ်ကို တရားမဝင်သော လုပ်ဆောင်ချက်များအတွက် အသုံးမပြုရန် သင်သဘောတူသည်၊ အောက်ပါတို့အပါအဝင်:', en: 'You agree not to use this website for any unlawful activities, including:' },
  prohibit_1: { my: 'ခွင့်ပြုချက်မရှိဘဲ ဒေတာများကို ဝင်ရောက်ရန် ကြိုးစားခြင်း။', en: 'Attempting to access unauthorized data.' },
  prohibit_2: { my: 'မှားယွင်းသော သို့မဟုတ် လွဲမှားစေသော အချက်အလက်များကို ပေးခြင်း။', en: 'Providing false or misleading information.' },
  prohibit_3: { my: 'ဝဘ်ဆိုဒ် လုံခြုံရေးအင်္ဂါရပ်များကို နှောင့်ယှက်ခြင်း။', en: 'Interfering with website security features.' },
  section_privacy_title: { my: '၂။ ကိုယ်ရေးကိုယ်တာ မူဝါဒ', en: '2. Privacy Policy' },
  privacy_effective_date: { my: 'အသက်ဝင်သည့်ရက်စွဲ: ၂၀၂၅ ခုနှစ်၊ ဩဂုတ်လ ၁၀ ရက်', en: 'Effective Date: August 10, 2025' },
  privacy_data_collection_section: { my: 'ကျွန်ုပ်တို့စုဆောင်းသော အချက်အလက်များ', en: 'Information We Collect' },
  data_collection_intro: { my: 'မှတ်ပုံတင်စဉ်အတွင်း သင်ပေးသော အချက်အလက်များကို ကျွန်ုပ်တို့ စုဆောင်းပါသည်၊ အောက်ပါတို့အပါအဝင်:', en: 'We collect information you provide during registration, including:' },
  personal_details: { my: 'ကိုယ်ရေးကိုယ်တာ အထောက်အထားများ (အမည်၊ ကျောင်းသားနံပါတ် စသည်)။', en: 'Personal Identifiers (name, student ID, etc.).' },
  contact_info: { my: 'ဆက်သွယ်ရန် အချက်အလက် (အီးမေးလ်၊ ဖုန်း၊ လိပ်စာ)။', en: 'Contact Information (email, phone, address).' },
  academic_info: { my: 'ပညာရေးဆိုင်ရာ အချက်အလက် (မေဂျာ၊ သင်တန်းရွေးချယ်မှုများ)။', en: 'Academic Information (major, course selections).' },
  privacy_data_use_section: { my: 'ကျွန်ုပ်တို့ အချက်အလက်များကို မည်သို့အသုံးပြုသနည်း', en: 'How We Use Information' },
  info_used_in: { my: 'စုဆောင်းထားသော အချက်အလက်များကို အောက်ပါတို့အတွက် အသုံးပြုသည်:', en: 'The information collected is used to:' },
  registration: { my: 'သင်တန်းမှတ်ပုံတင်ခြင်းနှင့် ပညာရေးဆိုင်ရာ မှတ်တမ်းများကို စီမံဆောင်ရွက်ရန်။', en: 'Process course registration and academic records.' },
  studies_announce: { my: 'သင်၏ သင်ကြားရေးနှင့် ကြေငြာချက်များနှင့် ပတ်သက်၍ သင်နှင့် ဆက်သွယ်ရန်။', en: 'Communicate with you about studies and announcements.' },
  impro_functionality: { my: 'ကျွန်ုပ်တို့၏ ဝန်ဆောင်မှုများနှင့် ဝဘ်ဆိုဒ် လုပ်ဆောင်နိုင်စွမ်းကို မြှင့်တင်ရန်။', en: 'Improve our services and website functionality.' },
  privacy_data_sharing_section: { my: 'အချက်အလက် မျှဝေခြင်း', en: 'Data Sharing' },
  data_sharing_P: { my: 'ကျွန်ုပ်တို့သည် သင်၏ ကိုယ်ရေးကိုယ်တာ အချက်အလက်များကို မရောင်းချပါ။ သင်၏ ပညာရေးဆိုင်ရာ မှတ်တမ်းများကို စီမံခန့်ခွဲရန် လိုအပ်သလို တက္ကသိုလ်ဌာနများ သို့မဟုတ် ပြင်ပဝန်ဆောင်မှုပေးသူများနှင့် ဒေတာများကို မျှဝေနိုင်ပါသည်။', en: 'We do not sell your personal information. Data may be shared with university departments or third-party service providers as necessary to manage your academic records.' },
  privacy_security_section: { my: 'အချက်အလက်လုံခြုံရေး', en: 'Data Security' },
  security_P: { my: 'သင်၏ ကိုယ်ရေးကိုယ်တာ အချက်အလက်များကို ခွင့်ပြုချက်မရှိဘဲ ဝင်ရောက်ခြင်း၊ ပြောင်းလဲခြင်း သို့မဟုတ် ထုတ်ဖော်ခြင်းမှ ကာကွယ်ရန် ကျိုးကြောင်းဆီလျော်သော လုံခြုံရေးအစီအမံများကို ကျွန်ုပ်တို့ အကောင်အထည်ဖော်ပါသည်။', en: 'We implement reasonable security measures to protect your personal information from unauthorized access, alteration, or disclosure.' },
};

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
    background-color: #fff;
    border-radius: 0.75rem;
    box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
    display: flex;
    flex-direction: column;
  }

  .policy-card:hover {
    transform: translateY(-8px);
    box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05);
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

  .policy-card ul li {
    position: relative;
    padding-left: 1.75rem;
    list-style: none;
  }

  .policy-card ul li::before {
    content: "\\f058";
    font-family: "Font Awesome 6 Free";
    font-weight: 900;
    position: absolute;
    left: 0;
    top: 5px;
    color: #3b82f6;
    font-size: 1rem;
  }
`;

export default function TermsPage() {
  const { t } = useLanguage();
  const rootRef = useRef<HTMLDivElement>(null);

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
        <section className="relative bg-white p-8 md:p-12 rounded-lg shadow-lg mb-16 overflow-hidden animate-section animate-on-scroll">
          <i className="fas fa-file-contract hero-icon" />
          <div className="relative z-10 text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-blue-900 mb-4 animate-title">{t('terms_policies_title', DICT)}</h1>
            <p className="text-lg text-gray-600 leading-relaxed animate-fade">{t('terms_policies_intro', DICT)}</p>
          </div>
        </section>

        <section className="mb-16 animate-section animate-on-scroll">
          <h2 className="text-4xl font-bold text-center text-blue-900 mb-10">{t('section_terms_title', DICT)}</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="policy-card p-6">
              <div className="flex items-center mb-4"><i className="fas fa-user-check text-3xl text-blue-500 mr-4" /><h3 className="text-xl font-semibold text-blue-800">{t('terms_account_section', DICT)}</h3></div>
              <p className="text-gray-600 flex-grow">{t('account_eligible', DICT)}</p>
            </div>
            <div className="policy-card p-6">
              <div className="flex items-center mb-4"><i className="fas fa-copyright text-3xl text-blue-500 mr-4" /><h3 className="text-xl font-semibold text-blue-800">{t('terms_intellectual_section', DICT)}</h3></div>
              <p className="text-gray-600 flex-grow">{t('intellectual_property', DICT)}</p>
            </div>
            <div className="policy-card p-6 md:col-span-2 lg:col-span-1">
              <div className="flex items-center mb-4"><i className="fas fa-ban text-3xl text-red-500 mr-4" /><h3 className="text-xl font-semibold text-blue-800">{t('terms_conduct_section', DICT)}</h3></div>
              <p className="text-gray-600 mb-3">{t('prohibit_act', DICT)}</p>
              <ul className="space-y-2 text-gray-600 text-sm flex-grow">
                <li>{t('prohibit_1', DICT)}</li>
                <li>{t('prohibit_2', DICT)}</li>
                <li>{t('prohibit_3', DICT)}</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="animate-section animate-on-scroll">
          <h2 className="text-4xl font-bold text-center text-blue-900 mb-4">{t('section_privacy_title', DICT)}</h2>
          <p className="text-center text-gray-500 mb-10">{t('privacy_effective_date', DICT)}</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-8">
            <div className="policy-card p-6">
              <div className="flex items-center mb-4"><i className="fas fa-database text-3xl text-blue-500 mr-4" /><h3 className="text-xl font-semibold text-blue-800">{t('privacy_data_collection_section', DICT)}</h3></div>
              <p className="text-gray-600 mb-3">{t('data_collection_intro', DICT)}</p>
              <ul className="space-y-2 text-gray-600 text-sm flex-grow">
                <li>{t('personal_details', DICT)}</li>
                <li>{t('contact_info', DICT)}</li>
                <li>{t('academic_info', DICT)}</li>
              </ul>
            </div>
            <div className="policy-card p-6">
              <div className="flex items-center mb-4"><i className="fas fa-tasks text-3xl text-blue-500 mr-4" /><h3 className="text-xl font-semibold text-blue-800">{t('privacy_data_use_section', DICT)}</h3></div>
              <p className="text-gray-600 mb-3">{t('info_used_in', DICT)}</p>
              <ul className="space-y-2 text-gray-600 text-sm flex-grow">
                <li>{t('registration', DICT)}</li>
                <li>{t('studies_announce', DICT)}</li>
                <li>{t('impro_functionality', DICT)}</li>
              </ul>
            </div>
            <div className="policy-card p-6">
              <div className="flex items-center mb-4"><i className="fas fa-share-alt text-3xl text-blue-500 mr-4" /><h3 className="text-xl font-semibold text-blue-800">{t('privacy_data_sharing_section', DICT)}</h3></div>
              <p className="text-gray-600 flex-grow">{t('data_sharing_P', DICT)}</p>
            </div>
            <div className="policy-card p-6">
              <div className="flex items-center mb-4"><i className="fas fa-shield-alt text-3xl text-blue-500 mr-4" /><h3 className="text-xl font-semibold text-blue-800">{t('privacy_security_section', DICT)}</h3></div>
              <p className="text-gray-600 flex-grow">{t('security_P', DICT)}</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
