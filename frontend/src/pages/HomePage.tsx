import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { siteApi } from '../api/client';
import HeroCarousel from '../components/HeroCarousel';

const DICT = {
  utycc_full_name: { my: 'နည်းပညာတက္ကသိုလ် (ရတနာပုံဆိုက်ဘာစီးတီး)', en: 'University of Technology (Yatanarpon Cyber City)' },
  hero_title: { my: 'နည်းပညာတက္ကသိုလ် (ရတနာပုံဆိုက်ဘာစီးတီး)', en: 'University of Technology - Yatanarpon Cyber City' },
  hero_subtitle: { my: 'စဉ်ဆက်မပြတ် ဖွံ့ဖြိုးတိုးတက်မှုအတွက် ဦးဆောင်အင်ဂျင်နီယာကျောင်း', en: 'A Leading Engineering Institution for Sustainable Development' },
  hero_button: { my: 'ကျောင်းအပ်ရန်', en: 'TO ENROLL' },
  stats_since: { my: 'တည်ထောင်ခဲ့သောနှစ်', en: 'Serving Since' },
  stats_students: { my: 'ကျောင်းသား/သူများ', en: 'Students' },
  stats_acceptance: { my: 'ဝင်ခွင့်ရရှိနှုန်း', en: 'Acceptance Rate' },
  stats_quality: { my: 'အရည်အသွေး အသိအမှတ်ပြု', en: 'Certified Quality' },
  about_title: { my: 'ကျွန်ုပ်တို့၏ မျှော်မှန်းချက်နှင့် ရည်မှန်းချက်', en: 'Our Vision & Mission' },
  about_p1: { my: 'နည်းပညာတက္ကသိုလ် (ရတနာပုံဆိုက်ဘာစီးတီး) ကို ၂၀၁၀ ခုနှစ်၊ အောက်တိုဘာလ ၁၇ ရက်နေ့တွင် သိပ္ပံနှင့်နည်းပညာဝန်ကြီးဌာန လက်အောက်၌ တည်ထောင်ခဲ့သည်။ တက္ကသိုလ်သည် ပြင်ဦးလွင်မြို့အနီး၊ ရတနာပုံဆိုက်ဘာစီးတီးတွင် တည်ရှိသည်။', en: 'Established on 17 October 2010, UTYCC is a public university under the Ministry of Science and Technology, located in Yatanarpon Cyber City, near Pyin Oo Lwin.' },
  vision_title: { my: 'မျှော်မှန်းချက်', en: 'Vision' },
  vision_text: { my: 'စဉ်ဆက်မပြတ် ဖွံ့ဖြိုးတိုးတက်မှုအတွက် ဦးဆောင်အင်ဂျင်နီယာကျောင်းတစ်ကျောင်း ဖြစ်လာစေရန်။', en: 'To be a leading engineering institution for sustainable development.' },
  mission_title: { my: 'ရည်မှန်းချက်', en: 'Mission' },
  mission_text: { my: 'အရည်အသွေးမြင့်မားသော သင်ကြားရေး၊ သုတေသနနှင့် လူမှုရေးအရ တာဝန်ယူမှုရှိသော အင်ဂျင်နီယာပညာရေးကို ပံ့ပိုးပေးရန်။', en: 'To provide high-quality teaching, research, and socially responsible engineering education.' },
  programs_title: { my: 'ပညာရေးအစီအစဉ်များ', en: 'Academic Programs' },
  bachelor_title: { my: "ဘွဲ့ကြိုသင်တန်းများ (၆ နှစ်)", en: "Bachelor's Degrees (6 Years)" },
  program_ist: { my: 'သတင်းအချက်အလက် သိပ္ပံနှင့် နည်းပညာ', en: 'Information Science and Technology (IST)' },
  program_ce: { my: 'ကွန်ပျူတာ အင်ဂျင်နီယာ', en: 'Computer Engineering (CE)' },
  program_ece: { my: 'အီလက်ထရောနစ် အင်ဂျင်နီယာ', en: 'Electronics Engineering (EcE)' },
  program_pre: { my: 'တိကျစက်မှု အင်ဂျင်နီယာ', en: 'Precision Engineering (PrE)' },
  program_ame: { my: 'အဆင့်မြင့် ဒြပ်ပစ္စည်း အင်ဂျင်နီယာ', en: 'Advanced Materials Engineering (AME)' },
  masters_title: { my: 'ဘွဲ့လွန်သင်တန်းများ (၂ နှစ်)', en: "Master's Degrees (2 Years)" },
  masters_text: { my: 'IST, CE, ECE, AME, နှင့် PrE ဘာသာရပ်များတွင် မဟာဘွဲ့သင်တန်းများကို သင်ကြားလျက်ရှိပြီး သင်တန်း coursework နှင့် ကျမ်းတစ်စောင် ပြုစုရန် လိုအပ်ပါသည်။', en: "Master's degrees are offered in IST, CE, ECE, AME, and PrE, combining coursework and a thesis." },
  phd_title: { my: 'ပါရဂူဘွဲ့ (၃ နှစ်)', en: 'Doctoral Degree (3 Years)' },
  phd_text: { my: 'သတင်းအချက်အလက်နည်းပညာဘာသာရပ်တွင် ပါရဂူဘွဲ့ (Ph.D.) သင်တန်းကို တက်ရောက်နိုင်သည်။', en: 'A Ph.D. program is available in Information Technology.' },
  view: { my: 'စာမေးပွဲရလဒ်ကြည့်ရန်', en: 'View Your Exam Results' },
  view1: { my: 'သင်၏ပညာရေးဆောင်ရွက်မှုကိုကြည့်ရှုပြီး နှစ်နှင့် semestersအားလုံးမှ နောက်ဆုံးစာမေးပွဲရလဒ်များကို စစ်ဆေးနိုင်ပါသည်။', en: 'Access your academic performance and check your latest exam results from all years and semesters.' },
  view2: { my: 'ရလဒ်များကြည့်ရန်', en: 'Check Results' },
  collab_title: { my: 'နိုင်ငံတကာ ပူးပေါင်းဆောင်ရွက်မှု', en: 'International Collaboration' },
  collab_acu_title: { my: 'အာဆီယံ-ကိုရီးယား ဆိုက်ဘာတက္ကသိုလ် (ACU)', en: 'ASEAN-KOREA Cyber University (ACU)' },
  collab_acu_text: { my: 'ဒေသတွင်း ဒစ်ဂျစ်တယ်ပညာရေး မြှင့်တင်ရန်အတွက် e-Learning ပရောဂျက်များတွင် ပါဝင်ဆောင်ရွက်လျက်ရှိသည်။', en: 'Engaging in e-Learning projects to enhance digital education across the region.' },
  collab_mu_title: { my: 'မီယာဇာကီ တက္ကသိုလ်၊ ဂျပန်', en: 'Miyazaki University, Japan' },
  collab_mu_text: { my: 'နိုင်ငံတကာ ပညာရေးဖလှယ်မှုကို အားပေးသည့် နှစ်နိုင်ငံ မဟာဘွဲ့ ပရိုဂရမ်ကို ဖွင့်လှစ်ထားသည်။', en: 'Offering a Double Master\'s Degree program, fostering international academic exchange.' },
  enroll_new_title: { my: 'ကျောင်းသား/သူအသစ်များ', en: 'New Students' },
  enroll_new_text: { my: 'သင်၏ ပညာရေးခရီးကို ကျွန်ုပ်တို့နှင့်အတူ စတင်လိုက်ပါ။ လာမည့် ပညာသင်နှစ်အတွက် ကျောင်းအပ်ရန် ဤနေရာကို နှိပ်ပါ။', en: 'Start your journey with us! Click here to enroll for the upcoming academic year.' },
  enroll_new_button: { my: 'ကျောင်းသား/သူအသစ်အဖြစ် စာရင်းသွင်းရန်', en: 'Enroll as a Fresher' },
  enroll_current_title: { my: 'လက်ရှိကျောင်းသား/သူများ', en: 'Current Students' },
  enroll_current_text: { my: 'ပြန်လည်ကြိုဆိုပါသည်။ နောက်နှစ်အတွက် ကျောင်းအပ်ခြင်းဖြင့် သင်၏ပညာရေးကို ဆက်လက်သင်ယူပါ။', en: 'Welcome back! Continue your studies by enrolling for the next year.' },
  enroll_current_button: { my: 'နောက်နှစ်အတွက် စာရင်းသွင်းရန်', en: 'Enroll for Next Year' },
  admission_closed_title: { my: 'ကျောင်းအပ်လက်ခံခြင်း ယာယီပိတ်ထားပါသည်', en: 'ADMISSIONS ARE CURRENTLY CLOSED' },
  admission_closed_text: { my: 'တက္ကသိုလ်မှ ကျောင်းသား/သူအသစ်များ လက်ခံခြင်းကို လက်ရှိတွင် ရပ်ဆိုင်းထားပါသည်။', en: 'Our university is not accepting new student applications at this time.' },
};

const HERO_SLIDES = [
  '/Img/hero-carousel/2.JPG',
  '/Img/hero-carousel/5.JPG',
  '/Img/hero-carousel/7.JPG',
  '/Img/utycc_buildings/front_view2.JPG',
  '/Img/utycc_buildings/lab.JPG',
  '/Img/utycc_buildings/lab3.JPG',
  '/Img/utycc_buildings/lecture.JPG',
  '/Img/utycc_buildings/workshop2.JPG',
];

const MAJORS = [
  { to: '/majors/ist', img: '/Img/logo/IST.webp', key: 'program_ist' },
  { to: '/majors/ce', img: '/Img/logo/CE.webp', key: 'program_ce' },
  { to: '/majors/ece', img: '/Img/logo/EcE.jpg', key: 'program_ece' },
  { to: '/majors/pre', img: '/Img/logo/PrE.png', key: 'program_pre' },
  { to: '/majors/ame', img: '/Img/logo/AME_updated.jpg', key: 'program_ame' },
];

function useCountUp(target: number, duration = 2000) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true;
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min((now - start) / duration, 1);
          setVal(Math.round(target * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, { threshold: 0.4 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [target, duration]);
  return { ref, val };
}

function StatNumber({ raw, suffix = '' }: { raw: string; suffix?: string }) {
  const num = parseInt(raw.replace(/\D/g, ''), 10) || 0;
  const { ref, val } = useCountUp(num);
  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>;
}

export default function HomePage() {
  const { lang, t } = useLanguage();
  const [settings, setSettings] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [showTop, setShowTop] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(false);

  useEffect(() => {
    siteApi.settings().then(setSettings).catch(() => {});
    siteApi.stats().then(setStats).catch(() => {});
  }, []);

  useEffect(() => {
    if (settings?.announcement_status === 'enabled' && settings?.announcement_text) {
      const id = setTimeout(() => setBannerVisible(true), 100);
      return () => clearTimeout(id);
    }
  }, [settings]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll-reveal animation (replaces animation_trigger.js)
  useEffect(() => {
    const els = document.querySelectorAll('.animate-on-scroll');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('is-visible'); });
    }, { threshold: 0.15 });
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const enrollmentOpen = settings?.enrollment_status !== 'closed';

  return (
    <>
      {settings?.announcement_status === 'enabled' && settings?.announcement_text && (
        <div
          id="announcement-banner"
          className={`relative bg-blue-50 border-b border-blue-200 transition-all duration-500 ease-in-out overflow-hidden ${bannerVisible ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}
          role="alert"
        >
          <div className="container mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between gap-4 py-3">
              <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-blue-500" />
              <div className="flex items-center gap-4 min-w-0 pl-4">
                <div className="flex-shrink-0 text-blue-600"><i className="fas fa-bullhorn" /></div>
                <div className="text-sm sm:text-base flex-grow text-blue-900"><p>{settings.announcement_text}</p></div>
              </div>
              <button
                type="button"
                onClick={() => setBannerVisible(false)}
                className="p-1 text-blue-700 rounded-full hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors flex-shrink-0"
                aria-label="Close"
              >
                <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hero */}
      <HeroCarousel slides={HERO_SLIDES.map(src => ({ src }))}>
        <div className="hero-overlay bg-gradient-to-br from-blue-900/40 to-blue-500/20 absolute inset-0" />
        <div className="hero-content container mx-auto px-6 text-center relative z-[3] flex flex-col justify-center items-center h-full">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 leading-tight text-white">{t('hero_title', DICT)}</h1>
          <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-3xl mx-auto font-light">{t('hero_subtitle', DICT)}</p>
          <a href="#enrollment-card" className="bg-white text-blue-800 font-bold py-3 px-8 rounded-full hover:bg-gray-200 transition text-lg shadow-lg btn-hover-effect">{t('hero_button', DICT)}</a>
        </div>
      </HeroCarousel>

      {/* Stats */}
      <section id="stats-section" className="bg-blue-800 text-white">
        <div className="container mx-auto px-6 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <i className="fas fa-calendar-alt text-3xl mb-2 text-blue-300" />
              <p className="text-xl font-bold">Established 2010</p>
              <p className="text-sm text-blue-200">{t('stats_since', DICT)}</p>
            </div>
            <div>
              <i className="fas fa-users text-3xl mb-2 text-blue-300" />
              <p className="text-xl font-bold"><StatNumber raw={stats?.students_stat ?? '3000'} /></p>
              <p className="text-sm text-blue-200">{t('stats_students', DICT)}</p>
            </div>
            <div>
              <i className="fas fa-check-circle text-3xl mb-2 text-blue-300" />
              <p className="text-xl font-bold"><StatNumber raw={stats?.acceptance_rate_stat ?? '21'} suffix="%" /></p>
              <p className="text-sm text-blue-200">{t('stats_acceptance', DICT)}</p>
            </div>
            <div>
              <i className="fas fa-award text-3xl mb-2 text-blue-300" />
              <p className="text-xl font-bold">ISO 9001:2015</p>
              <p className="text-sm text-blue-200">{t('stats_quality', DICT)}</p>
            </div>
          </div>
        </div>
      </section>

      <main id="about" className="container mx-auto px-6 py-16">
        {/* Vision & Mission + star logos */}
        <section className="mb-20">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="order-2 md:order-1">
              <h2 className="text-3xl font-bold text-blue-900 mb-4">{t('about_title', DICT)}</h2>
              <p className="text-gray-700 mb-6 leading-relaxed">{t('about_p1', DICT)}</p>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg text-blue-900 flex items-center">
                    <i className="fas fa-eye mr-3 text-blue-600" /><span>{t('vision_title', DICT)}</span>
                  </h3>
                  <p className="text-gray-600 ml-8">{t('vision_text', DICT)}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-blue-900 flex items-center">
                    <i className="fas fa-bullseye mr-3 text-blue-600" /><span>{t('mission_title', DICT)}</span>
                  </h3>
                  <p className="text-gray-600 ml-8">{t('mission_text', DICT)}</p>
                </div>
              </div>
            </div>
            <div className="star-wrapper">
              <div className="star-center"><img src="/Img/logo/utycc_logo_favicon/apple-touch-icon.png" className="logo-badge static-logo" alt="UTYCC" loading="lazy" /></div>
              {[
                { to: '/majors/ist', img: '/Img/logo/IST.webp', alt: 'IST', angle: '0deg' },
                { to: '/majors/ce', img: '/Img/logo/CE.webp', alt: 'CE', angle: '72deg' },
                { to: '/majors/ece', img: '/Img/logo/EcE.jpg', alt: 'EcE', angle: '144deg' },
                { to: '/majors/pre', img: '/Img/logo/PrE.png', alt: 'PrE', angle: '216deg' },
                { to: '/majors/ame', img: '/Img/logo/AME_updated.jpg', alt: 'AmE', angle: '288deg' },
              ].map(m => (
                <div key={m.alt} className="star-point" style={{ '--angle': m.angle } as React.CSSProperties}>
                  <Link to={m.to}><img src={m.img} className="logo-badge static-logo" alt={m.alt} loading="lazy" /></Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Programs */}
        <section id="programs" className="mb-20 bg-white p-8 md:p-12 rounded-lg shadow-lg animate-on-scroll">
          <h2 className="text-3xl font-bold text-blue-900 mb-10 text-center">{t('programs_title', DICT)}</h2>
          <div className="mb-10">
            <h3 className="text-2xl font-semibold text-blue-800 mb-6 border-b-2 border-blue-200 pb-2">{t('bachelor_title', DICT)}</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6 card_1">
              {MAJORS.map((m, i) => (
                <Link key={m.to} to={m.to} className="program-card" style={{ '--i': i + 1 } as React.CSSProperties}>
                  <div className="card-hover-effect border border-gray-200 rounded-lg p-6 hover:border-blue-500 h-full">
                    <img src={m.img} alt="" loading="lazy" />
                    <h3 className="text-lg font-bold text-blue-900">{t(m.key, DICT)}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-2xl font-semibold text-blue-800 mb-6 border-b-2 border-blue-200 pb-2">{t('masters_title', DICT)}</h3>
              <p className="text-gray-700">{t('masters_text', DICT)}</p>
            </div>
            <div>
              <h3 className="text-2xl font-semibold text-blue-800 mb-6 border-b-2 border-blue-200 pb-2">{t('phd_title', DICT)}</h3>
              <p className="text-gray-700">{t('phd_text', DICT)}</p>
            </div>
          </div>
          <br /><br />
          <div className="relative overflow-hidden shadow-lg group">
            <div className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110" style={{ backgroundImage: "url('/Img/utycc_buildings/roadmap.JPG')" }} />
            <div className="absolute inset-0 bg-black opacity-60" />
            <div className="relative z-10 p-6 md:p-10 text-white flex flex-col items-center justify-center text-center min-h-[250px]">
              <h2 className="text-3xl md:text-4xl font-extrabold mb-4 drop-shadow-md">{t('view', DICT)}</h2>
              <p className="max-w-md mb-8 text-sm md:text-base drop-shadow-sm">{t('view1', DICT)}</p>
              <Link to="/exam-results" className="inline-block px-8 py-3 bg-white text-blue-900 font-bold rounded-full shadow-lg transition-transform duration-300 transform-gpu hover:scale-105 hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-white focus:ring-opacity-50">{t('view2', DICT)}</Link>
            </div>
          </div>
        </section>

        {/* Collaboration */}
        <section id="collaboration" className="mb-16 animate-on-scroll">
          <h2 className="text-3xl font-bold text-blue-900 mb-8 text-center">{t('collab_title', DICT)}</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <a href="http://www.aseanoer.net/about/acu-project.acu" target="_blank" rel="noopener noreferrer">
              <div className="bg-white p-8 rounded-lg shadow-md flex items-center space-x-6 card-hover-effect">
                <img src="/Img/logo/unilogo/ACU-logo_large.jpg" className="w-24 h-24 rounded-full object-cover" alt="ACU Logo" />
                <div>
                  <h3 className="text-xl font-semibold text-blue-900">{t('collab_acu_title', DICT)}</h3>
                  <p className="text-gray-600 mt-1">{t('collab_acu_text', DICT)}</p>
                </div>
              </div>
            </a>
            <a href="https://www.miyazaki-u.ac.jp/english/" target="_blank" rel="noopener noreferrer">
              <div className="bg-white p-8 rounded-lg shadow-md flex items-center space-x-6 card-hover-effect">
                <img src="/Img/logo/unilogo/sec01logo.png" className="rounded-full" alt="Miyazaki University Logo" />
                <div>
                  <h3 className="text-xl font-semibold text-blue-900">{t('collab_mu_title', DICT)}</h3>
                  <p className="mt-1 shine_text">{t('collab_mu_text', DICT)}</p>
                </div>
              </div>
            </a>
          </div>
        </section>
      </main>

      {/* Enrollment */}
      <section id="enrollment-card" className="relative bg-cover bg-center py-12 sm:py-20 px-4" style={{ backgroundImage: "url('/Img/utycc_buildings/front_view.JPG')" }}>
        <div className="absolute inset-0 bg-black opacity-50" />
        <div className="relative container mx-auto max-w-5xl bg-white/90 backdrop-blur-sm rounded-lg shadow-2xl overflow-hidden animate-on-scroll">
          {enrollmentOpen ? (
            <div className="flex flex-col md:flex-row">
              <div className="flex-1 p-6 sm:p-10 flex flex-col items-center justify-center text-center">
                <h3 className="text-2xl sm:text-3xl font-bold text-blue-900 mb-4">{t('enroll_new_title', DICT)}</h3>
                <p className="text-base sm:text-lg text-gray-700 mb-6 max-w-sm">{t('enroll_new_text', DICT)}</p>
                <Link to="/register/new" className="w-full sm:w-auto bg-blue-800 text-white font-bold py-3 px-8 rounded-full hover:bg-blue-700 transition shadow-lg btn-hover-effect">{t('enroll_new_button', DICT)}</Link>
              </div>
              <div className="border-t md:border-t-0 md:border-l border-gray-300" />
              <div className="flex-1 p-6 sm:p-10 flex flex-col items-center justify-center text-center">
                <h3 className="text-2xl sm:text-3xl font-bold text-blue-900 mb-4">{t('enroll_current_title', DICT)}</h3>
                <p className="text-base sm:text-lg text-gray-700 mb-6 max-w-sm">{t('enroll_current_text', DICT)}</p>
                <Link to="/register/returning" className="w-full sm:w-auto bg-blue-800 text-white font-bold py-3 px-8 rounded-full hover:bg-blue-700 transition shadow-lg btn-hover-effect">{t('enroll_current_button', DICT)}</Link>
              </div>
            </div>
          ) : (
            <div className="p-8 md:p-12 text-center w-full">
              <div className="mx-auto bg-gray-200 w-32 h-32 rounded-full flex items-center justify-center mb-6"><img src="/Img/logo/utycc_logo.png" alt="UTYCC Logo" className="p-2" loading="lazy" /></div>
              <h1 className="text-3xl font-bold text-red-600 mb-4">{t('admission_closed_title', DICT)}</h1>
              <p className="text-gray-700 text-lg mb-8">{t('admission_closed_text', DICT)}</p>
            </div>
          )}
        </div>
      </section>

      {showTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-20 right-6 bg-blue-800 text-white w-12 h-12 rounded-full shadow-lg hover:bg-blue-700 focus:outline-none flex items-center justify-center btn-hover-effect z-50"
          aria-label="Back to top"
        >
          <i className="fas fa-arrow-up" />
        </button>
      )}
    </>
  );
}
