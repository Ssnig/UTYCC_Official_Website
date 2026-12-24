import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../context/LanguageContext';

gsap.registerPlugin(ScrollTrigger);

const DICT = {
  about_title: { my: "ကျွန်ုပ်တို့တက္ကသိုလ်အကြောင်း", en: "About Our University" },
  AOU: { my: 'ကျွန်ုပ်တို့၏ လေးစားထိုက်သော အဖွဲ့အစည်းတွင် ပညာရေးဆိုင်ရာ ထူးချွန်မှု၊ ဝေဖန်ပိုင်းခြားတွေးခေါ်မှုနှင့် တက်ကြွသောအသိုင်းအဝိုင်းကို ပြုစုပျိုးထောင်ရန် ရည်စူးပါသည်။ ကျောင်းသားများအား ၎င်းတို့နှစ်သက်ရာနယ်ပယ်တွင် ထူးချွန်ရန်နှင့် ကမ္ဘာကြီးအပေါ် အဓိပ္ပာယ်ပြည့်ဝသော အကျိုးသက်ရောက်မှုဖြစ်စေရန် လိုအပ်သော ကျွမ်းကျင်မှုနှင့် အသိပညာများ တပ်ဆင်ပေးနိုင်ရန် ဒီဇိုင်းထုတ်ထားသည့် ကွဲပြားသော ပရိုဂရမ်များကို ပေးအပ်ပါသည်။', en: "At our esteemed institution, we are dedicated to fostering academic excellence, critical thinking, and a vibrant community. We offer a diverse range of programs designed to equip students with the skills and knowledge needed to excel in their chosen fields and make a meaningful impact on the world." },
  mission_title: { my: "ကျွန်ုပ်တို့၏ ရည်မှန်းချက်", en: "Our Mission" },
  mission_text: { my: "ကမ္ဘာ့အဆင့်မီ နည်းပညာပညာရေးကို ပံ့ပိုးပေးရန်၊ သုတေသနနှင့် ဆန်းသစ်တီထွင်မှုကို မြှင့်တင်ရန်၊ နိုင်ငံ၏ နည်းပညာတိုးတက်မှုနှင့် လူမှုဘဝသာယာဝပြောရေးကို အထောက်အကူပြုနိုင်သော အရည်အချင်းပြည့်ဝသည့် ဘွဲ့ရများ မွေးထုတ်ရန်။", en: "To provide world-class technical education, foster research and innovation, and produce highly competent graduates who can contribute to the nation's technological advancement and societal well-being." },
  vision_title: { my: "ကျွန်ုပ်တို့၏ မျှော်မှန်းချက်", en: "Our Vision" },
  vision_text: { my: "နည်းပညာပညာရေးနှင့် သုတေသနတွင် ထိပ်တန်းထူးချွန်သော ဗဟိုဌာနတစ်ခုဖြစ်လာစေရန်၊ ဆန်းသစ်တီထွင်မှုနှင့် ရေရှည်တည်တံ့သော ဖွံ့ဖြိုးတိုးတက်မှုအတွက် ကျွန်ုပ်တို့၏ ပံ့ပိုးမှုများကို ကမ္ဘာက အသိအမှတ်ပြုစေရန်။", en: "To be a leading center of excellence in technology education and research, recognized globally for our contribution to innovation and sustainable development." },
  history_title: { my: "ကျွန်ုပ်တို့၏ သမိုင်းကြောင်း", en: "Our History" },
  history_2009_title: { my: "၂၀၁၀ - တည်ထောင်ခြင်း", en: "2010 - Foundation" },
  history_2009_text: { my: "နည်းပညာတက္ကသိုလ် (ရတနာပုံဆိုက်ဘာစီးတီး) ကို မြန်မာနိုင်ငံ၏ နည်းပညာပညာရေးအတွက် စံတစ်ခုအဖြစ် တည်ထောင်ခဲ့သည်။", en: "The University of Technology (Yatanarpon Cyber City) was established to be a benchmark for technological education in Myanmar." },
  history_2012_title: { my: "၂၀၁၄-၂၀၁၅ - ပထမဆုံး ဘွဲ့နှင်းသဘင်", en: "2014-2015 - First Graduating Class" },
  history_2012_text: { my: "နည်းပညာလောကတွင် မိမိတို့၏ခြေရာကို ချန်ထားရန် အဆင်သင့်ဖြစ်နေသော ကျွန်ုပ်တို့၏ ပထမဆုံး ဘွဲ့ရကျောင်းသားအသုတ်၏ ဘွဲ့နှင်းသဘင်ကို ဂုဏ်ပြုကျင်းပခဲ့သည်။", en: "Celebrated the convocation of our first batch of graduates, ready to make their mark in the tech industry." },
  history_2018_title: { my: "၂၀၁၈ - ပရိုဂရမ် တိုးချဲ့ခြင်း", en: "2018 - Program Expansion" },
  history_2018_text: { my: "ကမ္ဘာလုံးဆိုင်ရာ နည်းပညာအခင်းအကျင်း၏ ပြောင်းလဲလာသော လိုအပ်ချက်များကို ဖြည့်ဆည်းရန် အင်ဂျင်နီယာပရိုဂရမ်အသစ်များကို မိတ်ဆက်ခဲ့သည်။", en: "Introduced new engineering programs to meet the evolving demands of the global technology landscape." },
  history_2023_title: { my: "၂၀၂၃ - သုတေသနစင်တာအသစ်", en: "2023 - New Research Center" },
  history_2023_text: { my: "ဆန်းသစ်တီထွင်မှုနှင့် ပူးပေါင်းဆောင်ရွက်သော ပရောဂျက်များကို မြှင့်တင်ရန်အတွက် ခေတ်မီဆန်းသစ်သော သုတေသနစင်တာတစ်ခုကို ဖွင့်လှစ်ခဲ့သည်။", en: "Opened a state-of-the-art research center to promote innovation and collaborative projects." },
  numbers_title: { my: "UTYCC ကိန်းဂဏန်းများ", en: "UTYCC by the Numbers" },
  numbers_majors: { my: "အဓိက ပရိုဂရမ်များ", en: "Major Programs" },
  numbers_students: { my: "ကျောင်းသားများ", en: "Students" },
  numbers_faculty: { my: "မဟာဌာန၀င်များ", en: "Faculty Members" },
  numbers_alumni: { my: "ဘွဲ့ရကျောင်းသားဟောင်းများ", en: "Alumni" },
  major_programs_title: { my: "ကျွန်ုပ်တို့၏ အဓိက ပရိုဂရမ်များ", en: "Our Major Programs" },
  major_ist_title: { my: "သတင်းအချက်အလက် သိပ္ပံနှင့် နည်းပညာ (IST)", en: "Information Science and Technology (IST)" },
  major_ist_desc: { my: "လုပ်ငန်းအောင်မြင်မှုကို မြှင့်တင်ပေးသော သတင်းအချက်အလက်စနစ်များကို ဒီဇိုင်းဆွဲရန်၊ အကောင်အထည်ဖော်ရန်နှင့် စီမံခန့်ခွဲရန် သင်ယူနိုင်ပါသည်။", en: "Learn to design, implement, and manage information systems that drive business success." },
  major_ce_title: { my: "ကွန်ပျူတာ အင်ဂျင်နီယာ (CE)", en: "Computer Engineering (CE)" },
  major_ce_desc: { my: "ကွန်ပျူတာနည်းပညာနဲ့ အင်ဂျင်နီယာသိပ္ပံကို ပေါင်းစပ်ပြီး အဆင့်မြင့် ဟာ့ဒ်ဝဲနဲ့ ဆော့ဖ်ဝဲစနစ်များ ဖန်တီးရန် သင်ယူနိုင်ပါသည်။", en: "Combine computer science and electrical engineering to build hardware and software systems." },
  major_ece_title: { my: "အီလက်ထရောနစ် အင်ဂျင်နီယာ (EcE)", en: "Electronics Engineering (EcE)" },
  major_ece_desc: { my: "ကွန်ပျူတာ၊ အီလက်ထရောနစ်နှင့် လျှပ်စစ်နည်းပညာများကို ပေါင်းစပ်ပြီး နည်းလမ်းသစ်များကို ဖန်တီးရန် သင်ယူနိုင်ပါသည်။", en: "Explore the principles of electricity, electronics, and computing for innovative solutions." },
  major_pre_title: { my: "တိကျစက်ပစ္စည်းထုတ်လုပ်မှု အင်ဂျင်နီယာ (PrE)", en: "Precision Engineering (PrE)" },
  major_pre_desc: { my: "တိကျမှန်ကန်သော စက်ပစ္စည်းများနှင့် အစိတ်အပိုင်းများကို ဒီဇိုင်းဆွဲထုတ်လုပ်ပြီး အလိုအလျောက်ထိန်းချုပ်စနစ်များ ဖန်တီးနိုင်ရန် သင်ယူနိုင်ပါသည်။", en: "Learn to design and manufacture precise machinery and components, and to create automated control systems." },
  major_ame_title: { my: "အဆင့်မြင့်ဒြပ်ပစ္စည်းထုတ်လုပ်မှု အင်ဂျင်နီယာ (AME)", en: "Advanced Materials Engineering (AME)" },
  major_ame_desc: { my: "သတ္တုနှင့် သတ္တုစပ်ပစ္စည်းများကို ဒီဇိုင်းရေးဆွဲခြင်းနှင့် ဖွံ့ဖြိုးတိုးတက်စေရန် အခြေခံသိပ္ပံနှင့် နည်းပညာများကို သင်ယူနိုင်ပါသည်။", en: "Learn the fundamental science and technologies to design and develop metals and metal alloy materials." },
  card_button_text: { my: "ပိုမိုလေ့လာရန်", en: "Learn More" },
};

const MAJORS = [
  { to: '/majors/ist', img: '/Img/logo/IST.webp', alt: 'Information Science and Technology', titleKey: 'major_ist_title', descKey: 'major_ist_desc' },
  { to: '/majors/ce', img: '/Img/logo/CE.webp', alt: 'Computer Engineering', titleKey: 'major_ce_title', descKey: 'major_ce_desc' },
  { to: '/majors/ece', img: '/Img/logo/EcE.jpg', alt: 'Electronics Engineering', titleKey: 'major_ece_title', descKey: 'major_ece_desc' },
  { to: '/majors/pre', img: '/Img/logo/PrE.png', alt: 'Precision Engineering', titleKey: 'major_pre_title', descKey: 'major_pre_desc' },
  { to: '/majors/ame', img: '/Img/logo/AME_updated.jpg', alt: 'Advanced Materials Engineering', titleKey: 'major_ame_title', descKey: 'major_ame_desc' },
];

const TIMELINE = [
  { titleKey: 'history_2009_title', textKey: 'history_2009_text' },
  { titleKey: 'history_2012_title', textKey: 'history_2012_text' },
  { titleKey: 'history_2018_title', textKey: 'history_2018_text' },
  { titleKey: 'history_2023_title', textKey: 'history_2023_text' },
];

const STATS = [
  { icon: 'fas fa-graduation-cap', value: 5, labelKey: 'numbers_majors', stat: '5' },
  { icon: 'fas fa-users', value: 3000, labelKey: 'numbers_students', stat: '2000' },
  { icon: 'fas fa-chalkboard-teacher', value: 50, labelKey: 'numbers_faculty', stat: '150' },
  { icon: 'fas fa-user-graduate', value: 1027, labelKey: 'numbers_alumni', stat: '5000' },
];

function useCountUp(target: number, duration = 2000) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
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
          setVal(Math.round(target * p));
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

function StatNumber({ value, statAttr }: { value: number; statAttr: string }) {
  const { ref, val } = useCountUp(value);
  return (
    <div ref={ref} className="text-4xl font-bold text-blue-900" data-stat-value={statAttr}>
      {val.toLocaleString()}
    </div>
  );
}

/* ---------------- Memory Game (port of JS/memory_game.js) ---------------- */

const MG_IMAGES = [
  'https://placehold.co/100x100/f87171/ffffff?text=1',
  'https://placehold.co/100x100/fb923c/ffffff?text=2',
  'https://placehold.co/100x100/fbbf24/ffffff?text=3',
  'https://placehold.co/100x100/a3e635/ffffff?text=4',
  'https://placehold.co/100x100/4ade80/ffffff?text=5',
  'https://placehold.co/100x100/34d399/ffffff?text=6',
  'https://placehold.co/100x100/2dd4bf/ffffff?text=7',
  'https://placehold.co/100x100/60a5fa/ffffff?text=8',
  'https://placehold.co/100x100/818cf8/ffffff?text=9',
  'https://placehold.co/100x100/a78bfa/ffffff?text=10',
  'https://placehold.co/100x100/c084fc/ffffff?text=11',
  'https://placehold.co/100x100/e879f9/ffffff?text=12',
  'https://placehold.co/100x100/f472b6/ffffff?text=13',
  'https://placehold.co/100x100/78716c/ffffff?text=14',
];

interface MGCard {
  id: number;
  src: string;
  flipped: boolean;
  matched: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  a.sort(() => Math.random() - 0.5);
  return a;
}

function createBoard(): MGCard[] {
  const imgs = shuffle([...MG_IMAGES, ...MG_IMAGES]);
  return imgs.map((src, i) => ({ id: i, src, flipped: false, matched: false }));
}

export function MemoryGame() {
  const [open, setOpen] = useState(false);
  const [cards, setCards] = useState<MGCard[]>([]);
  const [first, setFirst] = useState<number | null>(null);
  const [lock, setLock] = useState(false);
  const [score, setScore] = useState(0);
  const [matches, setMatches] = useState(0);
  const [timeLeft, setTimeLeft] = useState(90);
  const [ended, setEnded] = useState<{ win: boolean } | null>(null);
  const timeouts = useRef<number[]>([]);

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeouts.current.push(id);
  };

  const startTimer = () => setTimeLeft(90);

  const resetGame = () => {
    setEnded(null);
    setScore(0);
    setMatches(0);
    setFirst(null);
    setLock(false);
    setCards(createBoard());
    startTimer();
  };

  const openGame = () => {
    setOpen(true);
    resetGame();
  };

  const closeGame = () => {
    setOpen(false);
    setEnded(null);
    setLock(false);
    setFirst(null);
    timeouts.current.forEach(clearTimeout);
    timeouts.current = [];
  };

  // Expose openGame for the 10-click trigger on the page
  useEffect(() => {
    (window as any).memoryGameToast_openGame = openGame;
    (window as any).memoryGameToast_closeGame = closeGame;
    return () => {
      delete (window as any).memoryGameToast_openGame;
      delete (window as any).memoryGameToast_closeGame;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Countdown timer (90s)
  useEffect(() => {
    if (!open || ended) return;
    const iv = window.setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          window.clearInterval(iv);
          setLock(true);
          later(() => setEnded({ win: false }), 500);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, ended]);

  const flipCard = (id: number) => {
    if (lock || ended) return;
    const card = cards.find(c => c.id === id);
    if (!card || card.matched || card.flipped || id === first) return;

    setCards(prev => prev.map(c => (c.id === id ? { ...c, flipped: true } : c)));

    if (first === null) {
      setFirst(id);
      return;
    }

    const firstCard = cards.find(c => c.id === first);
    if (firstCard && firstCard.src === card.src) {
      // Match
      setCards(prev => prev.map(c => (c.id === id || c.id === first ? { ...c, matched: true } : c)));
      setScore(s => s + 10);
      const newMatches = matches + 1;
      setMatches(newMatches);
      setFirst(null);
      if (newMatches === MG_IMAGES.length) {
        setLock(true);
        later(() => setEnded({ win: true }), 500);
      }
    } else {
      // No match — flip back after 1.2s
      setLock(true);
      later(() => {
        setCards(prev => prev.map(c => (c.id === id || c.id === first ? { ...c, flipped: false } : c)));
        setFirst(null);
        setLock(false);
      }, 1200);
    }
  };

  const minutes = Math.floor(Math.max(timeLeft, 0) / 60);
  const seconds = Math.max(timeLeft, 0) % 60;

  return (
    <div className={`memoryGameToast_overlay${open ? ' active' : ''}`} id="memoryGameToast_overlay">
      <div className="memoryGameToast_container">
        <div className="memoryGameToast_header">
          <h2>Memory Game</h2>
          <div className="memoryGameToast_stats">
            <div id="memoryGameToast_score">Score: {score}</div>
            <div id="memoryGameToast_timer">Time: {minutes}:{seconds < 10 ? '0' : ''}{seconds}</div>
          </div>
          <button className="memoryGameToast_closeBtn" id="memoryGameToast_closeBtn" title="Close Game" onClick={closeGame}>&times;</button>
        </div>
        <div className="memoryGameToast_grid" id="memoryGameToast_grid">
          {cards.map(card => (
            <div
              key={card.id}
              className={`memoryGameToast_card${card.flipped || card.matched ? ' flip' : ''}`}
              onClick={() => flipCard(card.id)}
            >
              <div className="memoryGameToast_card-face memoryGameToast_card-front">
                <img src={card.src} alt="Card Image" />
              </div>
              <div className="memoryGameToast_card-face memoryGameToast_card-back">
                <div className="memoryGameToast_logo-placeholder"></div>
              </div>
            </div>
          ))}
        </div>
        <div className={`memoryGameToast_modal${ended ? ' active' : ''}`} id="memoryGameToast_endGameModal">
          <div className="memoryGameToast_modal-content">
            <h3 id="memoryGameToast_modalTitle" className="memoryGameToast_modal-title">
              {ended ? (ended.win ? 'Congratulations!' : "Time's Up!") : 'You Won!'}
            </h3>
            <button id="memoryGameToast_playAgainBtn" className="memoryGameToast_playAgainBtn" onClick={resetGame}>
              {ended ? (ended.win ? 'Play Again' : 'Try Again') : 'Play Again'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AboutPage() {
  const { t } = useLanguage();
  const headerRef = useRef<HTMLHeadingElement>(null);
  const clicks = useRef(0);
  const clickTimer = useRef<number | undefined>(undefined);

  // GSAP scroll animations (replaces inline DOMContentLoaded script)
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

  // Secret: 10 clicks on "Our Major Programs" header within 2s opens the memory game
  const onHeaderClick = () => {
    clicks.current += 1;
    window.clearTimeout(clickTimer.current);
    clickTimer.current = window.setTimeout(() => { clicks.current = 0; }, 2000);
    if (clicks.current === 10) {
      (window as any).memoryGameToast_openGame?.();
      clicks.current = 0;
    }
  };

  return (
    <>
      <style>{`
        h1, h2, h3 { font-family: 'Oswald', sans-serif; }
        .hero-icon {
          position: absolute;
          right: 5%;
          top: 50%;
          transform: translateY(-50%);
          font-size: 14rem;
          opacity: 0.05;
          color: #1e3a8a;
          z-index: 1;
          pointer-events: none;
        }
        .stat-card {
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .stat-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
        }
        .timeline-item {
          position: relative;
          padding-left: 2.5rem;
          padding-bottom: 2rem;
          border-left: 2px solid #d1d5db;
        }
        .timeline-item:last-child {
          border-left: 2px solid transparent;
        }
        .timeline-dot {
          position: absolute;
          left: -0.5625rem;
          top: 0;
          height: 1rem;
          width: 1rem;
          background-color: #3b82f6;
          border-radius: 9999px;
          border: 2px solid white;
        }
        .uiverse-major-card {
          width: 100%;
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          transition: all 0.5s ease-in-out;
          clip-path: polygon(30px 0%, 100% 0, 100% calc(100% - 30px), calc(100% - 30px) 100%, 0 100%, 0% 30px);
          border-top-right-radius: 20px;
          border-bottom-left-radius: 20px;
          display: flex;
          flex-direction: column;
        }
        .uiverse-major-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
        }
        .uiverse-major-card .card-image {
          width: 100%;
          object-fit: cover;
        }
        .uiverse-major-card .card-content {
          padding: 1.5rem;
          flex-grow: 1;
          display: flex;
          flex-direction: column;
          text-align: center;
        }
        .uiverse-major-card .card-title {
          font-weight: bold;
          color: #111827;
          font-size: 1.25em;
          margin-bottom: 0.5rem;
        }
        .uiverse-major-card .card-info {
          font-weight: 400;
          color: #4b5563;
          font-size: 0.9em;
          margin-bottom: 1.5rem;
          flex-grow: 1;
        }
        .uiverse-major-card .card-button {
          padding: 0.8em 1.7em;
          border-radius: 25px;
          border: none;
          font-weight: bold;
          background: #1e40af;
          color: white;
          transition: 0.4s ease-in-out;
        }
        .uiverse-major-card .card-button:hover {
          background: #1d4ed8;
          cursor: pointer;
        }
      `}</style>

      <main className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <section className="relative bg-white p-8 md:p-12 rounded-lg shadow-lg mb-16 overflow-hidden animate-section">
          <i className="fas fa-university hero-icon"></i>
          <div className="relative z-10 text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-blue-900 mb-4 animate-title">{t('about_title', DICT)}</h1>
            <p className="text-lg text-gray-600 leading-relaxed animate-fade">{t('AOU', DICT)}</p>
          </div>
        </section>

        {/* Mission and Vision Section */}
        <section className="grid md:grid-cols-2 gap-8 mb-16 animate-section">
          <div className="bg-white p-8 rounded-lg shadow-lg text-center">
            <i className="fas fa-bullseye text-4xl text-blue-500 mb-4"></i>
            <h2 className="text-3xl font-bold text-blue-900 mb-3">{t('mission_title', DICT)}</h2>
            <p className="text-gray-600">{t('mission_text', DICT)}</p>
          </div>
          <div className="bg-white p-8 rounded-lg shadow-lg text-center">
            <i className="fas fa-eye text-4xl text-blue-500 mb-4"></i>
            <h2 className="text-3xl font-bold text-blue-900 mb-3">{t('vision_title', DICT)}</h2>
            <p className="text-gray-600">{t('vision_text', DICT)}</p>
          </div>
        </section>

        {/* University History Section */}
        <section className="mb-16 animate-section">
          <h2 className="text-4xl font-bold text-center text-blue-900 mb-10">{t('history_title', DICT)}</h2>
          <div className="max-w-3xl mx-auto">
            {TIMELINE.map(item => (
              <div className="timeline-item" key={item.titleKey}>
                <div className="timeline-dot"></div>
                <h3 className="text-xl font-semibold text-blue-800">{t(item.titleKey, DICT)}</h3>
                <p className="text-gray-600 mt-1">{t(item.textKey, DICT)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* By the Numbers Section */}
        <section className="mb-16 text-center animate-section">
          <h2 className="text-4xl font-bold text-blue-900 mb-10">{t('numbers_title', DICT)}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map(s => (
              <div className="stat-card bg-white p-6 rounded-lg shadow-lg" key={s.labelKey}>
                <i className={`${s.icon} text-4xl text-blue-500 mb-3`}></i>
                <StatNumber value={s.value} statAttr={s.stat} />
                <p className="text-gray-500">{t(s.labelKey, DICT)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Major Programs Section */}
        <section className="animate-section">
          <h2
            id="majorProgramsHeader"
            ref={headerRef}
            className="text-4xl font-bold text-center text-blue-900 mb-10 cursor-pointer"
            title="A secret awaits..."
            onClick={onHeaderClick}
          >
            {t('major_programs_title', DICT)}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6 card_1">
            {MAJORS.map(m => (
              <Link to={m.to} className="uiverse-major-card" key={m.to}>
                <img src={m.img} alt={m.alt} className="card-image w-full h-auto object-contain p-4" loading="lazy" />
                <div className="card-content">
                  <h3 className="card-title">{t(m.titleKey, DICT)}</h3>
                  <p className="card-info">{t(m.descKey, DICT)}</p>
                  <button className="card-button">{t('card_button_text', DICT)}</button>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <MemoryGame />
    </>
  );
}
