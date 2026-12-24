import { useEffect, useMemo, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../context/LanguageContext';
import { siteApi, ApiError } from '../api/client';

gsap.registerPlugin(ScrollTrigger);

interface ActivityItem {
  id: number;
  image_url: string;
  title_en: string;
  title_my: string;
  description_en: string;
  description_my: string;
  tag: string;
  activity_date?: string | null;
}

type ClubCategory = 'academic' | 'cultural' | 'sports';

interface ClubEntry {
  name: { en: string; my: string };
  description: { en: string; my: string };
  meeting: { en: string; my: string };
}

const DICT = {
  activities_title: { my: 'တက္ကသိုလ် လှုပ်ရှားမှုများ', en: 'University Activities' },
  activities_subtitle: { my: 'ကျွန်ုပ်တို့၏ စိတ်လှုပ်ရှားဖွယ် ကမ့်ပပ်ဘဝကို စူးစမ်း လေ့လာပါ', en: 'Explore our vibrant campus life' },
  academic_programs: { my: 'ပညာရေး အစီအစဉ်များ', en: 'Academic Programs' },
  academic: { my: 'ပညာရေး ထူးချွန်မှု', en: 'Academic Excellence' },
  research: { my: 'စိတ်ကိုစိန်ခေါ်သော သုတေသနဆွေးနွေးပွဲများ၊ ဟက်ကာသွန်များနှင့် ဘာသာရပ်စုံ ပရောဂျက်များ', en: 'Research symposiums, hackathons, and interdisciplinary projects that challenge minds.' },
  cultural_events: { my: 'ယဉ်ကျေးမှုပွဲများ', en: 'Cultural Events' },
  cultural_desc: { my: 'ကျွန်ုပ်တို့၏ နိုင်ငံတကာပွဲတော်များ၊ ဖျော်ဖြေပွဲများနှင့် ပြပွဲများဖြင့် ကွဲပြားမှုများကို ဂုဏ်ပြုပါ', en: 'Celebrate diversity with our international festivals, performances, and exhibitions.' },
  sports: { my: 'အားကစားနှင့် ကစားကွင်းများ', en: 'Athletics & Sports' },
  sports_desc: { my: 'တက်ကြွစွာနေထိုင်ရန်နှင့် အသင်းအဖွဲ့ငယ်များ တည်ဆောက်ရန် ကျွန်ုပ်တို့၏ ပြိုင်ပွဲအသင်းများ သို့မဟုတ် ပျော်ပွဲစားလိဂ်များတွင် ပါဝင်ပါ', en: 'Join our competitive teams or recreational leagues to stay active and build teamwork.' },
  learn_more: { my: 'ပိုမိုလေ့လာရန် →', en: 'Learn more →' },
  gallery_section_label: { my: 'အထူးပြသထားသော အခိုက်အတန့်များ', en: 'Featured Moments' },
  gallery_section_title: { my: 'တက္ကသိုလ်ဘဝကို ဖြတ်သန်းကြည့်ရှုခြင်း', en: 'Glide Through Campus Life' },
  gallery_section_description: {
    my: 'UTYCC ရှိ လှုပ်ရှားမှုများ၊ လက်တွေ့ခန်းများနှင့် နေ့စဉ်ဘဝများကို မြင်တွေ့နိုင်သော ပုံရိပ်များကို ကြည့်ရှုလိုက်ပါ။ ကျွန်ုပ်တို့၏ အသိုက်အဝန်းကို ဖြတ်သန်းစီးဆင်းနေသော မြစ်တစ်စင်းကဲ့သို့ ပုံရိပ်များကို ကြည့်ရှုလိုက်ပါ။',
    en: 'Drift along a ribbon of highlights featuring activities, labs, and daily life at UTYCC. Watch the snapshots flow by like a river weaving through our community.',
  },
  gallery_tag_campus: { my: 'တက္ကသိုလ်ဧရိယာ', en: 'Campus' },
  gallery_tag_community: { my: 'လူ့အသိုင်းအဝိုင်း', en: 'Community' },
  gallery_tag_innovation: { my: 'တီထွင်မှု', en: 'Innovation' },
  gallery_tag_events: { my: 'ပွဲများ', en: 'Events' },
  load_error: { my: 'ဓာတ်ပုံများကို ဖွင့်၍မရပါ။', en: 'Could not load gallery photos.' },
  no_activities: { my: 'လှုပ်ရှားမှုဓာတ်ပုံများ မရှိသေးပါ။', en: 'No activity photos available yet.' },
  meeting_label: { my: 'တွေ့ဆုံချိန်:', en: 'Meeting:' },
};

const CLUBS_DATA: Record<ClubCategory, { title: { en: string; my: string }; clubs: ClubEntry[] }> = {
  academic: {
    title: { en: 'Academic Clubs & Activities', my: 'ပညာရေး ကလပ်များနှင့် လှုပ်ရှားမှုများ' },
    clubs: [
      {
        name: { en: 'Computer Science Club', my: 'ကွန်ပျူတာသိပ္ပံ ကလပ်' },
        description: { en: 'For students interested in programming, algorithms, and software development.', my: 'ပရိုဂရမ်ရေးသားခြင်း၊ အယ်လ်ဂိုရီသမ်းများနှင့် ဆော့ဖ်ဝဲဖွံ့ဖြိုးရေးတို့ကို စိတ်ဝင်စားသော ကျောင်းသားများအတွက်' },
        meeting: { en: 'Every Tuesday, 4pm, Main Building Room', my: 'အင်္ဂါနေ့တိုင်း ညနေ ၄နာရီ၊ အဓိကအဆောက်အဦး အခန်း' },
      },
      {
        name: { en: 'Engineering Society', my: 'အင်ဂျင်နီယာအသင်း' },
        description: { en: 'Open to all engineering students with workshops and guest lectures.', my: 'အင်ဂျင်နီယာကျောင်းသားအားလုံးအတွက် ပွဲဦးထွက်သင်တန်းများနှင့် အထူးဟောပြောပွဲများဖြင့် ဖွင့်လှစ်ထားသည်။' },
        meeting: { en: 'Every Wednesday, 5pm, Engineering Hall', my: 'ဗုဒ္ဓဟူးနေ့တိုင်း ညနေ ၅နာရီ၊ အင်ဂျင်နီယာခန်းမ' },
      },
      {
        name: { en: 'Math Circle', my: 'သင်္ချာအသင်း' },
        description: { en: 'Explore advanced mathematical concepts beyond the classroom.', my: 'စာသင်ခန်းပြင်ပမှ အဆင့်မြင့်သင်္ချာအယူအဆများကို စူးစမ်း လေ့လာပါ။' },
        meeting: { en: 'Every Friday, 4pm, Main Building Room', my: 'သောကြာနေ့တိုင်း ညနေ ၄နာရီ၊ အဓိကအဆောက်အဦး အခန်း' },
      },
    ],
  },
  cultural: {
    title: { en: 'Cultural Clubs & Events', my: 'ယဉ်ကျေးမှု ကလပ်များနှင့် ပွဲများ' },
    clubs: [
      {
        name: { en: 'International Students Association', my: 'နိုင်ငံတကာကျောင်းသားအသင်း' },
        description: { en: 'Celebrating cultural diversity with events and food festivals.', my: 'ပွဲများနှင့် အစားအသောက်ပွဲတော်များဖြင့် ယဉ်ကျေးမှုကွဲပြားမှုကို ဂုဏ်ပြုခြင်း။' },
        meeting: { en: 'First Friday of each month, 5pm, Student Hall', my: 'လအစသောကြာနေ့တိုင်း ညနေ ၅နာရီ၊ ကျောင်းသားခန်းမ' },
      },
      {
        name: { en: 'Film Society', my: 'ရုပ်ရှင်အသင်း' },
        description: { en: 'Weekly screenings and discussions of international cinema.', my: 'နိုင်ငံတကာရုပ်ရှင်များ၏ အပတ်စဉ်ပြသခြင်းနှင့် ဆွေးနွေးပွဲများ။' },
        meeting: { en: 'Every Thursday, 7pm, Arts Building Theater', my: 'ကြာသပတေးနေ့တိုင်း ည ၇နာရီ၊ အနုပညာအဆောက်အဦး ရုံး' },
      },
      {
        name: { en: 'Music Club', my: 'ဂီတကလပ်' },
        description: { en: 'To reduce stress and to keep happy at University life', my: 'တက္ကသိုလ်ဘဝတွင် စိတ်ဖိစီးမှုလျှော့ချရန်နှင့် ပျော်ရွှင်စေရန်' },
        meeting: { en: 'Every Wednesday, 4pm, Lecture Hall 4', my: 'ဗုဒ္ဓဟူးနေ့တိုင်း ညနေ ၄နာရီ၊ ပို့ချခန်း ၄' },
      },
      {
        name: { en: 'Dance Troupe', my: 'အကအဖွဲ့' },
        description: { en: 'Learn and perform traditional dances from around the world.', my: 'ကမ္ဘာတစ်ဝှမ်းမှ ရိုးရာအကများကို လေ့လာခြင်းနှင့် ဖျော်ဖြေခြင်း။' },
        meeting: { en: 'Every Tuesday & Thursday, 4:30pm, Lecture Hall 4', my: 'အင်္ဂါနှင့် ကြာသပတေးနေ့တိုင်း ညနေ ၄:၃၀နာရီ၊ ပို့ချခန်း ၄' },
      },
    ],
  },
  sports: {
    title: { en: 'Sports Teams & Activities', my: 'အားကစားအသင်းများနှင့် လှုပ်ရှားမှုများ' },
    clubs: [
      {
        name: { en: 'Basketball Team', my: 'ဘတ်စကက်ဘောအသင်း' },
        description: { en: 'Competitive team playing in inter-university leagues.', my: 'တက္ကသိုလ်ချင်းဆိုင်ရာ လိဂ်များတွင် ပြိုင်ပွဲဝင်အသင်း။' },
        meeting: { en: 'Monday/Wednesday/Friday, 6:30am, Beside Hall', my: 'တနင်္လာ/ဗုဒ္ဓဟူး/သောကြာနေ့တိုင်း မနက် ၆:၃၀နာရီ၊ ခန်းမဘေး' },
      },
      {
        name: { en: 'Badminton Club', my: 'ကြက်တောင်ရိုက် ကလပ်' },
        description: { en: 'Beginner to advanced Badminton for all students.', my: 'ကျောင်းသားအားလုံးအတွက် အခြေခံမှ အဆင့်မြင့်အထိ ကြက်တောင်ရိုက်။' },
        meeting: { en: 'Daily, 7am and 5pm, Wellness Center', my: 'နေ့တိုင်း မနက် ၇နာရီနှင့် ညနေ ၅နာရီ၊ ကျန်းမာရေးစင်တာ' },
      },
      {
        name: { en: 'Football Club', my: 'ဘောလုံးကလပ်' },
        description: { en: 'Group runs and training for football.', my: 'ဘောလုံးအတွက် အသုတ်လိုက်ပြေးခြင်းနှင့် လေ့ကျင့်ခြင်း။' },
        meeting: { en: 'Tuesday/Thursday, 6am, Main Gate', my: 'အင်္ဂါ/ကြာသပတေးနေ့တိုင်း မနက် ၆နာရီ၊ အဓိကတံခါး' },
      },
      {
        name: { en: 'E-sport Club', my: 'အီးစပို့ကလပ်' },
        description: { en: 'To improve team work and skill and more friendly', my: 'အသင်းအဖွဲ့လုပ်ဆောင်မှုနှင့် ကျွမ်းကျင်မှုတိုးတက်စေ ရန် နှင့် ပိုမိုခင်မင်ရင်း နှီးစေ ရန်' },
        meeting: { en: 'Saturday mornings, 9am, At Hall', my: 'စနေနေ့မနက်ပိုင်းတိုင်း မနက် ၉နာရီ၊ ခန်းမ၌' },
      },
    ],
  },
};

export default function ActivityPage() {
  const { lang, t } = useLanguage();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeModal, setActiveModal] = useState<ClubCategory | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    siteApi.activities()
      .then((res: { activities?: ActivityItem[] }) => {
        if (!cancelled) setActivities(res.activities ?? []);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : t('load_error', DICT));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [t]);

  useEffect(() => {
    const sections = gsap.utils.toArray<HTMLElement>('.animate-section');
    sections.forEach(section => {
      gsap.from(section, {
        scrollTrigger: { trigger: section, start: 'top 85%', toggleActions: 'play none none none' },
        y: 50,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
      });
    });
    return () => { ScrollTrigger.getAll().forEach(st => st.kill()); };
  }, []);

  useEffect(() => {
    document.body.style.overflow = activeModal ? 'hidden' : 'auto';
    return () => { document.body.style.overflow = 'auto'; };
  }, [activeModal]);

  const riverImages = useMemo(() => {
    const urls = activities.map(a => a.image_url).filter(Boolean).slice(0, 10);
    if (urls.length === 0) return [];
    const base = [...urls];
    while (base.length < 10) {
      base.push(...urls);
    }
    return [...base, ...base];
  }, [activities]);

  const currentClubGroup = activeModal ? CLUBS_DATA[activeModal] : null;

  return (
    <>
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .floating-icon { animation: float 3s ease-in-out infinite; }
        .activity-card { transition: all 0.3s ease; transform-origin: top center; }
        .activity-card:hover {
          transform: translateY(-5px) scale(1.02);
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        }
        .club-card { transition: all 0.3s ease; border-left: 4px solid transparent; }
        .club-card:hover { transform: translateX(5px); border-left-color: #3b82f6; }
        .river-wrapper { position: relative; padding: 80px 0; margin-bottom: 4rem; }
        .river-background {
          position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none;
        }
        .river-background::before, .river-background::after {
          content: ""; position: absolute; border-radius: 9999px; filter: blur(0.5px); opacity: 0.7;
          background: linear-gradient(135deg, rgba(191, 219, 254, 0.65), rgba(59, 130, 246, 0.45));
        }
        .river-background::before { width: min(1200px, 90vw); height: clamp(160px, 28vw, 240px); }
        .river-background::after {
          width: min(1000px, 75vw); height: clamp(120px, 20vw, 200px); transform: rotate(-3deg);
          background: linear-gradient(135deg, rgba(96, 165, 250, 0.35), rgba(30, 64, 175, 0.4));
        }
        .river-carousel {
          position: relative; width: min(1200px, 92vw); height: clamp(200px, 32vw, 280px);
          margin: 0 auto; overflow: hidden; --river-duration: 40s;
        }
        .river-carousel::before {
          content: ""; position: absolute; inset: 0;
          background: radial-gradient(circle at 50% 50%, rgba(191, 219, 254, 0.35), transparent 65%);
          filter: blur(5px); z-index: 0;
        }
        .river-track {
          position: absolute; top: 50%; left: 0; display: flex;
          gap: clamp(1rem, 2vw, 1.75rem); padding-right: clamp(1rem, 2vw, 1.75rem);
          transform: translate(0, -50%); animation: river-scroll var(--river-duration) linear infinite;
          will-change: transform; z-index: 1;
        }
        .river-item {
          flex: 0 0 clamp(140px, 16vw, 200px); height: clamp(105px, 12vw, 150px);
          border-radius: 24px; overflow: hidden; box-shadow: 0 15px 40px -18px rgba(15, 23, 42, 0.55);
          background-size: cover; background-position: center; position: relative;
        }
        .river-item::after {
          content: ""; position: absolute; inset: 0;
          background: linear-gradient(180deg, rgba(15, 23, 42, 0) 45%, rgba(15, 23, 42, 0.35));
          opacity: 0; transition: opacity 0.3s ease;
        }
        .river-item:hover::after { opacity: 1; }
        @keyframes river-scroll {
          from { transform: translate(0, -50%); }
          to { transform: translate(-50%, -50%); }
        }
        .modal-overlay {
          position: fixed; inset: 0; background-color: rgba(0, 0, 0, 0.5);
          display: flex; justify-content: center; align-items: center; z-index: 1000;
          opacity: 0; pointer-events: none; transition: opacity 0.3s ease;
        }
        .modal-overlay.active { opacity: 1; pointer-events: all; }
        .modal-content {
          position: relative; background-color: white; border-radius: 0.5rem;
          width: 90%; max-width: 800px; max-height: 90vh; overflow-y: auto;
          transform: translateY(20px); transition: transform 0.3s ease;
        }
        .modal-overlay.active .modal-content { transform: translateY(0); }
        .close-modal {
          position: absolute; top: 15px; right: 15px; background: none; border: none;
          font-size: 1.5rem; cursor: pointer; color: #6b7280;
        }
        .close-modal:hover { color: #374151; }
        .content-before-footer { padding-bottom: 5rem; }
        .pinterest-gallery { column-count: 1; column-gap: 1.5rem; }
        @media (min-width: 640px) { .pinterest-gallery { column-count: 2; } }
        @media (min-width: 1024px) { .pinterest-gallery { column-count: 3; } }
        @media (min-width: 1280px) { .pinterest-gallery { column-count: 4; } }
        .gallery-item { break-inside: avoid; margin-bottom: 1.5rem; }
        .gallery-card {
          position: relative; display: block; overflow: hidden; border-radius: 1.25rem;
          background-color: #ffffff; box-shadow: 0 18px 45px -25px rgba(15, 23, 42, 0.45);
          transition: transform 0.4s ease, box-shadow 0.4s ease;
        }
        .gallery-card:hover { transform: translateY(-6px); box-shadow: 0 24px 50px -25px rgba(30, 64, 175, 0.45); }
        .gallery-image { width: 100%; height: auto; object-fit: cover; transition: transform 0.6s ease; }
        .gallery-card:hover .gallery-image { transform: scale(1.05); }
        .gallery-meta { padding: 1.25rem 1.5rem 1.5rem; }
        .gallery-meta h3 { font-size: 1.1rem; font-weight: 600; color: #1e3a8a; margin-bottom: 0.35rem; }
        .gallery-meta p { font-size: 0.9rem; color: #4b5563; line-height: 1.45; }
        .gallery-tag {
          position: absolute; top: 1rem; left: 1rem; background: rgba(30, 64, 175, 0.85);
          color: #fff; font-size: 0.7rem; letter-spacing: 0.08em; text-transform: uppercase;
          padding: 0.35rem 0.75rem; border-radius: 9999px; font-weight: 600; z-index: 2;
        }
        .loader {
          border: 4px solid #f3f3f3; border-top: 4px solid #3498db;
          border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite;
        }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        @media (max-width: 768px) { .content-before-footer { padding-bottom: 3rem; } }
      `}</style>

      <main className="container mx-auto px-4 content-before-footer py-12">
        <section className="mb-16" id="about">
          <h1 className="text-4xl font-bold text-center text-blue-800 mb-2">{t('activities_title', DICT)}</h1>
          <p className="text-xl text-center text-gray-600 mb-8">{t('activities_subtitle', DICT)}</p>

          {/* Pinterest Gallery Section */}
          <section id="campus-gallery" className="mb-16 animate-section">
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="loader" />
              </div>
            ) : error ? (
              <p className="text-center text-red-500">{error}</p>
            ) : activities.length === 0 ? (
              <p className="text-center text-gray-500">{t('no_activities', DICT)}</p>
            ) : (
              <div className="pinterest-gallery" id="pinterest-gallery-container">
                {activities.map(photo => {
                  const title = lang === 'my' ? (photo.title_my || photo.title_en) : (photo.title_en || photo.title_my);
                  const description = lang === 'my' ? (photo.description_my || photo.description_en) : (photo.description_en || photo.description_my);
                  const tagKey = `gallery_tag_${photo.tag}`;
                  const tagText = tagKey in DICT ? t(tagKey, DICT) : photo.tag;
                  return (
                    <article key={photo.id} className="gallery-item">
                      <div className="gallery-card">
                        <span className="gallery-tag">{tagText}</span>
                        <img src={photo.image_url} alt={title} className="gallery-image" loading="lazy" />
                        <div className="gallery-meta">
                          <h3>{title}</h3>
                          <p>{description}</p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* River Carousel Section */}
          {riverImages.length > 0 && (
            <section className="mb-20" id="river-carousel-section">
              <div className="text-center max-w-3xl mx-auto mb-10">
                <span className="inline-block uppercase tracking-[0.3em] text-xs text-blue-600 font-semibold mb-3">
                  {t('gallery_section_label', DICT)}
                </span>
                <h2 className="text-3xl md:text-4xl font-bold text-blue-900 mb-3">
                  {t('gallery_section_title', DICT)}
                </h2>
                <p className="text-gray-600 text-base md:text-lg">
                  {t('gallery_section_description', DICT)}
                </p>
              </div>
              <div className="river-wrapper">
                <div className="river-background" aria-hidden="true" />
                <div className="river-carousel" id="riverCarousel" role="list">
                  <div className="river-track" role="presentation">
                    {riverImages.map((src, idx) => (
                      <div
                        key={idx}
                        className="river-item"
                        style={{ backgroundImage: `url(${src})` }}
                        role="listitem"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Activities Grid */}
          <section id="programs">
            <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">{t('academic_programs', DICT)}</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-6">
              {/* Academic Activities */}
              <div className="activity-card bg-white p-6 rounded-lg shadow-lg">
                <div className="text-blue-600 mb-4 floating-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-center mb-3">{t('academic', DICT)}</h3>
                <p className="text-gray-600 text-center">{t('research', DICT)}</p>
                <div className="mt-4 text-center">
                  <button
                    type="button"
                    className="learn-more-btn text-blue-600 hover:text-blue-800 font-medium"
                    onClick={() => setActiveModal('academic')}
                  >
                    {t('learn_more', DICT)}
                  </button>
                </div>
              </div>

              {/* Cultural Activities */}
              <div className="activity-card bg-white p-6 rounded-lg shadow-lg">
                <div className="text-blue-600 mb-4 floating-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-center mb-3">{t('cultural_events', DICT)}</h3>
                <p className="text-gray-600 text-center">{t('cultural_desc', DICT)}</p>
                <div className="mt-4 text-center">
                  <button
                    type="button"
                    className="learn-more-btn text-blue-600 hover:text-blue-800 font-medium"
                    onClick={() => setActiveModal('cultural')}
                  >
                    {t('learn_more', DICT)}
                  </button>
                </div>
              </div>

              {/* Sports Activities */}
              <div className="activity-card bg-white p-6 rounded-lg shadow-lg">
                <div className="text-blue-600 mb-4 floating-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-center mb-3">{t('sports', DICT)}</h3>
                <p className="text-gray-600 text-center">{t('sports_desc', DICT)}</p>
                <div className="mt-4 text-center">
                  <button
                    type="button"
                    className="learn-more-btn text-blue-600 hover:text-blue-800 font-medium"
                    onClick={() => setActiveModal('sports')}
                  >
                    {t('learn_more', DICT)}
                  </button>
                </div>
              </div>
            </div>
          </section>
        </section>
      </main>

      {/* Clubs Modal */}
      <div
        className={`modal-overlay${activeModal ? ' active' : ''}`}
        id="clubsModal"
        onClick={e => { if (e.target === e.currentTarget) setActiveModal(null); }}
      >
        <div className="modal-content">
          <button type="button" className="close-modal" onClick={() => setActiveModal(null)} aria-label="Close modal">
            &times;
          </button>
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800" id="modalTitle">
                {currentClubGroup ? (lang === 'my' ? currentClubGroup.title.my : currentClubGroup.title.en) : ''}
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="clubsContainer">
              {currentClubGroup?.clubs.map(club => (
                <div key={club.name.en} className="club-card bg-gray-50 p-4 rounded-lg shadow-sm">
                  <h4 className="text-lg font-semibold text-blue-700 mb-1">
                    {lang === 'my' ? club.name.my : club.name.en}
                  </h4>
                  <p className="text-gray-600 text-sm mb-2">
                    {lang === 'my' ? club.description.my : club.description.en}
                  </p>
                  <p className="text-gray-500 text-xs">
                    <strong>{t('meeting_label', DICT)}</strong> {lang === 'my' ? club.meeting.my : club.meeting.en}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
