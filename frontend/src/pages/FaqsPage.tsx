import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const DICT = {
  faq: { my: 'အမေးများသော မေးခွန်းများ', en: 'Frequently Asked Questions' },
  faq2: { my: 'အောက်တွင် အများဆုံးမေးလေ့ရှိသော မေးခွန်းများကို ရှာဖွေပါ။', en: 'Find answers to your most common questions below.' },
  q1: { my: 'UTYCC ကို ဘယ်ခုနှစ်မှာ တည်ထောင်ခဲ့ပါသလဲ။', en: 'In which year was UTYCC founded?' },
  p1: { my: '၂၀၁၀ ခုနှစ်၊ အောက်တိုဘာလ ၁၇ ရက်', en: 'October 17, 2010' },
  q2: { my: 'UTYCC ၏ လိပ်စာနှင့် ဆက်သွယ်ရန် အချက်အလက်များက ဘာတွေလဲ။', en: 'What is the address and contact information of UTYCC?' },
  p2: { my: 'လိပ်စာ – ရတနာပုံဆိုက်ဘာစီးတီး၊ ပြင်ဦးလွင်၊ မန္တလေးတိုင်းဒေသကြီး<br>ဖုန်း – +၉၅၉၄၄၅၇၆၇၈၃၄<br>ဖက်စ် – +၉၅၉၄၄၅၇၆၇၈၃၄<br>အီးမေးလ် – hr.admin@utycc.edu.mm', en: 'Address – Yadanapon Cyber City, Pyin Oo Lwin, Mandalay Region<br>Phone – +959445767834<br>Fax – +959445767834<br>Email – hr.admin@utycc.edu.mm' },
  q3: { my: 'B.E. (ဘွဲ့ကြို) သင်တန်းက ဘယ်လောက်ကြာပါသလဲ၊ ဘွဲ့ရရန် ဘာတွေလိုအပ်ပါသလဲ။', en: 'How long is the B.E. (Undergraduate) program and what are the requirements for graduation?' },
  p3: { my: 'သင်တန်းကြာချိန်<br>G10 – ၆ နှစ်<br>G12 – ၅ နှစ်<br><br>လိုအပ်ချက်<br>အသေးစား ကျမ်း', en: 'Duration<br>G10 – 6 years<br>G12 – 5 years<br><br>Requirements<br>Mini thesis' },
  q4: { my: 'M.E. (ဘွဲ့လွန်) သင်တန်းက ဘယ်လောက်ကြာပါသလဲ၊ ဘွဲ့ရရန် ဘာတွေလိုအပ်ပါသလဲ။', en: 'How long is the M.E. (Postgraduate) program and what are the requirements for graduation?' },
  p4: { my: 'သင်တန်းကြာချိန်<br>၂ နှစ် (၁ နှစ် သင်တန်း + ၁ နှစ် ကျမ်း)<br><br>လိုအပ်ချက်<br>ကျမ်း', en: 'Duration<br>2 years (1 year coursework + 1 year thesis)<br><br>Requirements<br>Thesis' },
  q5: { my: 'Ph.D. (IT) သင်တန်းက ဘယ်လောက်ကြာပါသလဲ၊ ဘွဲ့ရရန် ဘာတွေလိုအပ်ပါသလဲ။', en: 'How long is the Ph.D. (IT) program and what are the requirements for graduation?' },
  p5: { my: 'သင်တန်းကြာချိန်<br>၃ နှစ် (၁ နှစ် သင်တန်း + ၂ နှစ် စာတမ်း)<br><br>လိုအပ်ချက်<br>စာတမ်း', en: 'Duration<br>3 years (1 year coursework + 2 years dissertation )<br><br>Requirements<br>Dissertation' },
  q6: { my: 'UTYCC တွင် မည်သည့်မေဂျာများ တက်ရောက်နိုင်သနည်း။', en: ' What majors are offered at UTYCC?' },
  p6: { my: 'B.E. & M.E.<br>သတင်းအချက်အလက်သိပ္ပံနှင့် နည်းပညာ<br>ကွန်ပျူတာအင်ဂျင်နီယာ<br>အီလက်ထရောနစ်အင်ဂျင်နီယာ<br>တိကျစက်မှု အင်ဂျင်နီယာ<br>အဆင့်မြင့်ဒြပ်ပစ္စည်း အင်ဂျင်နီယာ<br><br>Ph.D.<br>သတင်းအချက်အလက်နည်းပညာ (IT)<br>အီလက်ထရောနစ်အင်ဂျင်နီယာ', en: 'B.E. & M.E.<br>Information Science and Technology<br>Computer Engineering<br>Electronics Engineering<br>Precision Engineering<br>Advanced Materials Engineering<br><br>Ph.D.<br>Information Technology (IT)<br>Electronics Engineering' },
  q7: { my: 'လက်ရှိ ပါမောက္ခချုပ်က ဘယ်သူလဲ။', en: 'Who is the current Rector of UTYCC?' },
  p7: { my: 'ဒေါက်တာအောင်ဆန်းလင်း (ပါမောက္ခ၊ ပါမောက္ခချုပ်)', en: 'Dr. Aung Sann Lin (Professor, Rector of UTYCC)' },
  q8: { my: 'ကျောင်းသား/သူများကို ထောက်ပံ့‌ကူညီပေးသော ဌာနများက ဘာတွေလဲ။', en: 'What departments support UTYCC students?' },
  p8: { my: 'အထောက်အပံ့ဌာနများ<br>စောင့်ရှောက်ထိန်းသိမ်း ရေးဌာန၊<br>အုပ်ချုပ်ရေးဌာန၊<br>ငွေကြေးဌာန၊<br>ကျောင်းသားရေးရာဌာန<br><br>သင်ကြားရေးဌာနများ<br>မြန်မာစာဌာန၊<br>အင်္ဂလိပ်စာဌာန၊<br>အင်ဂျင်နီယာသင်္ချာဌာန၊<br>အင်ဂျင်နီယာရူပဗေဒဌာန၊<br>အင်ဂျင်နီယာဓာတုဗေဒဌာန', en: 'Supporting Departments <br>Maintenance <br>Administration <br>Finance <br>Student Affairs Department <br><br>Academic Departments <br>Myanmar <br>English <br>Engineering Mathematics <br>Engineering Physics <br>Engineering Chemistry' },
  search_placeholder: { my: 'မေးခွန်းများကို ရှာဖွေပါ...', en: 'Search for a question...' },
  tab_general: { my: 'အထွေထွေ', en: 'General' },
  tab_academics: { my: 'ပညာရေး', en: 'Academics' },
  tab_admissions: { my: 'ဝင်ခွင့်နှင့် ဘွဲ့', en: 'Admissions & Graduation' },
  no_results: { my: 'ကိုက်ညီသောမေးခွန်းများ မတွေ့ပါ။', en: 'No matching questions found.' },
  ca1: { my: 'သင်၏ အဖြေကို ရှာမတွေ့သေးဘူးလား။', en: "Still Can't Find Your Answer?" },
  ca2: { my: 'ကျွန်ုပ်တို့၏အဖွဲ့သည် ကူညီရန် အသင့်ရှိပါသည်။ တစ်ဦးချင်းအကူအညီအတွက် ကျွန်ုပ်တို့ထံ တိုက်ရိုက်ဆက်သွယ်ပါ။', en: 'Our team is here to help! Reach out to us directly for personalized assistance.' },
  ca3: { my: 'အကူအညီရယူရန်', en: 'Contact Support' },
  dev1: { my: 'သို့မဟုတ် Project Team ဆက်သွယ်ပါ', en: 'Or Contact The Development Team' },
  dev2: { my: 'ကျွန်ုပ်တို့၏အဖွဲ့သည် ကူညီရန် အသင့်ရှိပါသည်။ တစ်ဦးချင်းအကူအညီအတွက် ကျွန်ုပ်တို့ထံ တိုက်ရိုက်ဆက်သွယ်ပါ။', en: 'Our team is here to help! Reach out to us directly for personalized assistance.' },
  dev3: { my: 'Project Team ဆက်သွယ်ရန်', en: 'Contact Dev' },
};

const SECTIONS = [
  {
    id: 'general',
    items: ['q1', 'q2', 'q7', 'q8'],
  },
  {
    id: 'academics',
    items: ['q6'],
  },
  {
    id: 'admissions',
    items: ['q3', 'q4', 'q5'],
  },
] as const;

const TABS = [
  { id: 'general', icon: 'fas fa-university', labelKey: 'tab_general' },
  { id: 'academics', icon: 'fas fa-book-open', labelKey: 'tab_academics' },
  { id: 'admissions', icon: 'fas fa-graduation-cap', labelKey: 'tab_admissions' },
] as const;

const PAGE_CSS = `
  :root {
    --primary: #0350a3;
    --primary-dark: #02356a;
    --accent: #ff6b35;
    --light: #f4f4f4;
    --dark: #333;
  }

  .faq-tabs {
    border-bottom: 2px solid #dee2e6;
  }

  .faq-tab {
    transition: all 0.3s ease;
    border-bottom: 3px solid transparent;
  }

  .faq-tab.active {
    color: var(--primary);
    border-bottom-color: var(--primary);
  }

  .faq-tab:hover {
    color: var(--primary-dark);
    background-color: #f0f0f0;
  }

  .search-container {
    position: relative;
  }

  .search-icon {
    position: absolute;
    left: 16px;
    top: 50%;
    transform: translateY(-50%);
    color: #9ca3af;
  }

  .faq-search-input {
    padding-left: 470px;
    height: 50px;
    font-size: 1rem;
  }

  .faq-search-input:focus {
    box-shadow: 0 0 0 3px rgba(3, 80, 163, 0.2);
    border-color: var(--primary);
  }

  .accordion .accordion-item {
    border: 1px solid #ddd;
    margin-bottom: 10px;
    border-radius: 8px;
    overflow: hidden;
    transition: all 0.3s ease;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  }

  .accordion .accordion-item:hover {
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
    border-color: var(--primary);
  }

  .accordion .accordion-header {
    background: linear-gradient(to right, #f8f9fa, #e9ecef);
    padding: 18px 20px;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
    color: #333;
    transition: all 0.3s ease;
  }

  .accordion .accordion-header:hover {
    background: linear-gradient(to right, #e9ecef, #dee2e6);
  }

  .accordion .accordion-content {
    padding: 0 20px;
    max-height: 0;
    overflow: hidden;
    transition: max-height 0.4s ease-out, padding 0.4s ease-out;
    background-color: #ffffff;
  }

  .accordion .accordion-content.active {
    padding: 20px;
    max-height: 500px;
  }

  .accordion .accordion-header::after {
    content: "\\f078";
    font-family: "Font Awesome 5 Free", "Font Awesome 6 Free";
    font-weight: 900;
    font-size: 1em;
    transition: transform 0.3s ease;
  }

  .accordion .accordion-header.active::after {
    content: "\\f077";
  }

  .cta-section {
    text-align: center;
    padding: 50px 40px;
    background: linear-gradient(135deg, var(--primary), var(--primary-dark));
    border-radius: 12px;
    margin-top: 40px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  }

  .cta-section h2 {
    color: #ffffff;
    margin-bottom: 15px;
    font-size: 2.2rem;
    font-weight: 700;
  }

  .cta-section p {
    font-size: 1.1em;
    color: #e0e0e0;
    margin-bottom: 25px;
    max-width: 600px;
    margin-left: auto;
    margin-right: auto;
  }

  .cta-section .btn {
    display: inline-block;
    background: white;
    color: var(--primary);
    padding: 14px 30px;
    text-decoration: none;
    border-radius: 50px;
    font-size: 1.1em;
    font-weight: 600;
    transition: all 0.3s ease;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  }

  .cta-section .btn:hover {
    background: #f0f0f0;
    transform: translateY(-3px) scale(1.05);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(20px);
    }

    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .animate-fadeIn {
    animation: fadeIn 0.8s ease forwards;
  }

  .back-to-top {
    position: fixed;
    bottom: 30px;
    right: 30px;
    width: 50px;
    height: 50px;
    border-radius: 50%;
    background: var(--primary);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    opacity: 0;
    transform: translateY(20px);
    transition: all 0.3s ease;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
    z-index: 1000;
    border: none;
  }

  .back-to-top.visible {
    opacity: 1;
    transform: translateY(0);
  }

  .back-to-top:hover {
    background: var(--primary-dark);
    transform: translateY(-5px);
  }

  @media (max-width: 768px) {
    .container {
      margin: 10px;
      padding: 15px;
    }
  }
`;

export default function FaqsPage() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<(typeof SECTIONS)[number]['id']>('general');
  const [query, setQuery] = useState('');
  const [openItem, setOpenItem] = useState<string | null>(null);
  const [showTop, setShowTop] = useState(false);

  const searching = query.trim().length > 0;

  const plainText = (key: string) =>
    t(key, DICT).replace(/<[^>]*>/g, ' ').toLowerCase();

  const allItems = SECTIONS.flatMap(section =>
    section.items.map(questionKey => ({
      sectionId: section.id,
      questionKey,
      answerKey: `p${questionKey.slice(1)}` as const,
      text: `${plainText(questionKey)} ${plainText(`p${questionKey.slice(1)}`)}`,
    })),
  );

  const resultsFound = searching
    ? allItems.filter(item => item.text.includes(query.trim().toLowerCase())).length
    : allItems.length;

  const itemMatches = (questionKey: string, answerKey: string) => {
    if (!searching) return true;
    const term = query.trim().toLowerCase();
    return `${plainText(questionKey)} ${plainText(answerKey)}`.includes(term);
  };

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 300);
    window.addEventListener('scroll', onScroll);
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleItem = (id: string) => {
    setOpenItem(current => (current === id ? null : id));
  };

  return (
    <>
      <style>{PAGE_CSS}</style>
      <header className="mb-12 rounded-3xl overflow-hidden shadow-2xl py-4">
        <div className="relative h-96">
          <img src="/Img/utycc_buildings/lab3.JPG" alt="Hero image of a bustling university campus" className="absolute inset-0 w-full h-full object-cover brightness-75" loading="lazy" />
          <div className="relative z-10 flex items-center justify-center h-full bg-black bg-opacity-40">
            <div className="text-center text-white p-4 animate-fadeIn">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-4">{t('faq', DICT)}</h1>
              <p className="text-xl">{t('faq2', DICT)}</p>
            </div>
          </div>
        </div>
      </header>
      <br />

      <main className="container mx-auto px-4 pb-20">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 search-container">
            <input
              type="text"
              id="faq-search"
              className="faq-search-input w-full p-3 border border-gray-300 rounded-lg focus:outline-none"
              placeholder={t('search_placeholder', DICT)}
              value={query}
              onChange={event => setQuery(event.target.value)}
            />
          </div>

          <div className="faq-tabs flex flex-wrap justify-center mb-8 gap-4 md:gap-8">
            {TABS.map(tab => (
              <button
                key={tab.id}
                type="button"
                className={`faq-tab px-4 py-2 font-semibold text-lg ${!searching && activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <i className={`${tab.icon} mr-2`} /><span>{t(tab.labelKey, DICT)}</span>
              </button>
            ))}
          </div>

          {SECTIONS.map(section => {
            const sectionVisible = searching || section.id === activeTab;
            return (
              <section key={section.id} id={section.id} className={`faq-section animate-fadeIn ${sectionVisible ? '' : 'hidden'}`}>
                <div className="accordion">
                  {section.items.map(questionKey => {
                    const answerKey = `p${questionKey.slice(1)}`;
                    const itemId = `${section.id}-${questionKey}`;
                    const matches = itemMatches(questionKey, answerKey);
                    const open = openItem === itemId;
                    return (
                      <div key={itemId} className="accordion-item" style={{ display: matches ? 'block' : 'none' }}>
                        <div
                          className={`accordion-header ${open ? 'active' : ''}`}
                          role="button"
                          tabIndex={0}
                          onClick={() => toggleItem(itemId)}
                          onKeyDown={event => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              toggleItem(itemId);
                            }
                          }}
                          dangerouslySetInnerHTML={{ __html: t(questionKey, DICT) }}
                        />
                        <div className={`accordion-content ${open ? 'active' : ''}`}>
                          <p dangerouslySetInnerHTML={{ __html: t(answerKey, DICT) }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}

          <div id="no-results" className={`text-center text-gray-500 my-8 ${searching && resultsFound === 0 ? '' : 'hidden'}`}>
            {t('no_results', DICT)}
          </div>
        </div>

        <section className="cta-section mt-16 animate-fadeIn">
          <h2>{t('ca1', DICT)}</h2>
          <p>{t('ca2', DICT)}</p>
          <Link to="/feedback" className="btn">{t('ca3', DICT)}</Link>
        </section>
        <br />
        <section className="cta-section mt-16 animate-fadeIn">
          <h2>{t('dev1', DICT)}</h2>
          <p>{t('dev2', DICT)}</p>
          <Link to="/dev-team" className="btn">{t('dev3', DICT)}</Link>
        </section>
      </main>

      <button
        type="button"
        className={`back-to-top ${showTop ? 'visible' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
      >
        <i className="fas fa-arrow-up" />
      </button>
    </>
  );
}
