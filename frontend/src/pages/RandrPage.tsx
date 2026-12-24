import { useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';

const DICT = {
  rules_title: { my: 'ကျောင်းသား/များအတွက် စည်းကမ်းနှင့် စည်းမျဉ်းများ', en: 'Student Rules & Regulations' },
  T1: { my: '၁။ ငြိမ်းချမ်းသော သင်ယူမှု ပတ်ဝန်းကျင်', en: '1. Peaceful Learning Environment' },
  T2: { my: '၂။ ကိုယ်ကျင့်တရား ချိုးဖောက်မှု တားမြစ်ခြင်း', en: '2. Prohibition of Moral Misconduct' },
  T3: { my: '၃။ ကျောင်းစည်းကမ်းများကို တင်းကြပ်စွာ လိုက်နာခြင်း', en: '3. Strict Adherence to School Discipline' },
  T4: { my: '၄။ စာမေးပွဲ စည်းမျဉ်းများကို လိုက်နာခြင်း', en: '4. Compliance with Exam Regulations' },
  T5: { my: '၅။ အဝတ်အစားနှင့် အပြုအမူ', en: '5. Dress Code and Conduct' },
  T6: { my: '၆။ တပြိုင်နက် တက်ရောက်ခြင်း', en: '6. Simultaneous Enrollment' },
  V: { my: ' အပြစ်ဒဏ်များ', en: 'Penalties for Violation' },
  p1: { my: 'ကျောင်းသား/သူများသည် ငြိမ်းချမ်းသော သင်ယူမှုပတ်ဝန်းကျင်ကို တိုက်ရိုက်ဖြစ်စေ၊ တစ်ဆင့်ခံဖြစ်စေ ပျက်စီးစေခြင်း သို့မဟုတ် ထိခိုက်စေခြင်း မပြုရ။', en: 'Students must not directly or indirectly disrupt or cause harm to the peaceful learning environment.' },
  p2: { my: 'ကျောင်းသား/သူများသည် မူးယစ်ဆေးဝါးများကို အသုံးပြုခြင်း၊ ပိုင်ဆိုင်ခြင်း၊ ဝယ်ယူခြင်း၊ ရောင်းချခြင်း သို့မဟုတ် ဖြန့်ဝေခြင်းများကို တင်းကျပ်စွာ တားမြစ်ထားသည်။ အတန်းများ၊ လက်မှုအလုပ်ရုံများနှင့် ကျောင်းတွင်း စသည့်နေရာများတွင် ဆေးလိပ်သောက်ခြင်း သို့မဟုတ် ကွမ်းစားခြင်းများကိုလည်း တင်းကျပ်စွာတားမြစ်ထားသည်။', en: 'Students are strictly prohibited from using, possessing, buying, selling, or distributing narcotics. Smoking or chewing betel nut in classrooms, workshops, and campus premises is also forbidden.' },
  p3: { my: 'ကျောင်းသား/သူများသည် တက္ကသိုလ်၊ ကောလိပ် နှင့် ပညာရေးအဖွဲ့အစည်း၏ စည်းမျဉ်းများနှင့် စည်းကမ်းများအားလုံးကို လိုက်နာရမည်ဖြစ်ပြီး၊ ကျောင်းအချိန်ပြင်ပတွင်ပါ အပြုအမူနှင့် စကားအပြောအဆိုတို့ကိုပါ လိုက်နာရမည်။', en: 'Students must adhere to all rules and regulations of the university/college/institute, including behavior and speech outside school hours.' },
  p4: { my: 'ကျောင်းသား/သူများသည် ကျောင်းဝန်းထဲတွင်ဖြစ်စေ၊ ကျောင်းပြင်ပတွင်ဖြစ်စေ မိန်းကလေးကျောင်းသား/သူများ သို့မဟုတ် အမျိုးသမီးများကို စွပ်စွဲခြင်း သို့မဟုတ် ထိခိုက်စေခြင်း မပြုရ။', en: 'Students must not harass or harm female students or other women, on or off campus.' },
  p5: { my: 'လောင်းကစားလုပ်ခြင်း၊ အရက်သောက်ခြင်း သို့မဟုတ် မူးယစ်ဆေးဝါးများ အသုံးပြုခြင်းတို့ကို ကျောင်းဝန်းထဲတွင်ဖြစ်စေ၊ ကျောင်းပြင်ပတွင်ဖြစ်စေ တင်းကျပ်စွာ တားမြစ်ထားသည်။', en: 'Gambling, drinking alcohol, or using intoxicants are strictly prohibited on and off campus.' },
  p6: { my: 'ကျောင်းသား/သူများသည် သူတို့၏ ဆရာ/ဆရာမများ၏ ညွှန်ကြားချက်များနှင့် လမ်းညွှန်ချက်များကို လိုက်နာရမည်။', en: 'Students must obey the instructions and guidance of their teachers.' },
  p7: { my: 'ကျောင်းသား/သူများသည် ကျောင်းဝန်းထဲတွင်ဖြစ်စေ၊ ကျောင်းပြင်ပတွင်ဖြစ်စေ၊ အခြားသူများ၏ ပစ္စည်းများကို ဖျက်ဆီးခြင်း၊ ခိုးယူခြင်း သို့မဟုတ် အကြမ်းဖက်အားဖြင့် ယူသွားခြင်း မပြုရ။', en: 'Students must not destroy, steal, or forcibly take the property of others, whether on or off campus.' },
  p8: { my: 'ကျောင်းသား/သူများ အချင်းချင်းဖြစ်စေ၊ ကျောင်းပြင်ပမှ အပြင်လူများနှင့်ဖြစ်စေ အကြမ်းဖက်ခိုက်ရန်ဖြစ်ပွားခြင်း မပြုရ။', en: 'Fighting among students or with outsiders is not permitted, on or off campus.' },
  p9: { my: 'ကျောင်းသား/သူများသည် ကျောင်းအချိန်ပြင်ပတွင် တက္ကသိုလ်၊ ကောလိပ် နှင့် ပညာရေးအဖွဲ့အစည်း၏ စည်းမျဉ်းများနှင့် စည်းကမ်းများအားလုံးကို လိုက်နာရမည်။', en: 'Students must adhere to all rules and regulations of the university/college/institute, including behavior and speech outside school hours.' },
  p10: { my: 'ကျောင်းသား/သူများသည် အတန်းများကို ပုံမှန်တက်ရောက်ရမည်။', en: 'All students must attend classes regularly.' },
  p11: { my: 'ကျောင်းသား/သူသည် အတန်းတင်စာမေးပွဲအတွက် အရည်အချင်းပြည့်မီရန် တစ်နှစ်တာ ပညာသင်နှစ်အတွင်း အနည်းဆုံး **၇၅% အတန်းတက်ရောက်မှု** ရှိရမည်။ ၇၅% ထက်နည်းသော တက်ရောက်မှုရှိသော ကျောင်းသား/သူများကို နောက်ဆုံးစာမေးပွဲဖြေဆိုခွင့် မပေးပါ။', en: 'To be eligible for the final exam, a student must have a minimum of **75% class attendance** throughout the academic year. Students with less than 75% attendance will not be allowed to take the final exam.' },
  p12: { my: 'ကျောင်းသားများသည် ကျောင်းမှ သတ်မှတ်ထားသော စည်းကမ်းနှင့် စည်းမျဉ်များကို အပါအဝင် မိမိတို့ တက်ရောက်နေသော သီးသန့်ဘာသာရပ်များအတွက် သတ်မှတ်ထားသော စည်းမျဉ်များကိုလည်း လိုက်နာရမည်။', en: 'Students must abide by the rules and regulations set by the school and for their specific courses.' },
  p13: { my: 'ကျောင်းသား/သူများသည် စာသင်နှစ်ဝက်စာမေးပွဲကို အားလုံးဖြေဆိုရမည်။ နှစ်ဝက်စာမေးပွဲကို မဖြေဆိုနိုင်ပါက နောက်ဆုံးစာမေးပွဲကို ဖြေဆိုခွင့်ပေးမည် မဟုတ်ပါ။', en: 'All students must take the mid-term exam. If a student misses the mid-term exam, they will not be allowed to take the final exam.' },
  p14: { my: 'ကျောင်းသား/သူများသည် စာမေးပွဲအတွင်း လိမ်လည်ခြင်း သို့မဟုတ် မည်သည့် မသမာသော နည်းလမ်းကိုမဆို အသုံးပြုပါက ပြင်းထန်သော အရေးယူမှုကို ခံကြရမည်။', en: 'Cheating or using any dishonest means during an exam will result in severe action.' },
  p15: { my: 'ကျောင်းသား/သူများသည် သတ်မှတ်ထားသော ကျောင်းဝတ်စုံကို ဝတ်ဆင်ရမည်ဖြစ်ပြီး၊ ကျောင်းသား/သူအဖြစ် သင့်တော်သော အပြုအမူနှင့် စကားပြောဆိုမှုကို ပြုလုပ်ရမည်။', en: 'Students must wear the designated uniform and behave and speak in a manner appropriate for a student.' },
  p16: { my: 'ဤတက္ကသိုလ်တွင် တက်ရောက်နေစဉ်အတွင်း ကျောင်းသား/သူများသည် အခြား တက္ကသိုလ်၊ ကောလိပ် သို့မဟုတ် ပညာရေးအဖွဲ့အစည်းတစ်ခုခုတွင် တပြိုင်နက် တက်ရောက်ခြင်း မပြုရ။ ဤစည်းမျဉ်းကို ချိုးဖောက်ပါက အဆိုပါ ကျောင်းသား/သူကို အမည်စာရင်းမှ ဖယ်ရှားမည်ဖြစ်သည်။', en: 'While attending this university, students are not permitted to be simultaneously enrolled in any other university, college, or institute. Violation of this rule will result in the student being removed from the roster.' },
  p17: { my: 'အထက်ဖော်ပြပါ အချက်များကို သေချာစွာ ဖတ်ရှုနားလည်ပြီးနောက် ဤစည်းမျဉ်းများကို မလိုက်နာခြင်း သို့မဟုတ် ချိုးဖောက်ခြင်း ပြုလုပ်ပါက ပြစ်မှု၏ ပြင်းထန်မှုအပေါ် မူတည်၍ သင့်လျော်သော အရေးယူမှုများကို ခံရမည်ဖြစ်သည်။', en: 'Upon a thorough reading and understanding of the above-mentioned points, any failure to comply with or violation of these rules will result in disciplinary action appropriate to the severity of the offense.' },
};

const RULES = [
  {
    className: 'rule-card p-6 flex flex-col',
    icon: 'fas fa-handshake-angle text-3xl text-blue-500 mr-4',
    titleKey: 'T1',
    listClassName: 'space-y-3 text-gray-600 flex-grow',
    items: ['p1'],
  },
  {
    className: 'rule-card p-6 flex flex-col',
    icon: 'fas fa-user-check text-3xl text-blue-500 mr-4',
    titleKey: 'T3',
    listClassName: 'space-y-3 text-gray-600 flex-grow',
    items: ['p10', 'p11', 'p12'],
  },
  {
    className: 'rule-card p-6 flex flex-col',
    icon: 'fas fa-file-signature text-3xl text-blue-500 mr-4',
    titleKey: 'T4',
    listClassName: 'space-y-3 text-gray-600 flex-grow',
    items: ['p13', 'p14'],
  },
  {
    className: 'rule-card p-6 md:col-span-2 lg:col-span-3 flex flex-col',
    icon: 'fas fa-ban text-3xl text-red-500 mr-4',
    titleKey: 'T2',
    listClassName: 'space-y-3 text-gray-600 grid grid-cols-1 md:grid-cols-2 gap-x-6',
    items: ['p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9'],
  },
  {
    className: 'rule-card p-6 flex flex-col',
    icon: 'fas fa-user-tie text-3xl text-blue-500 mr-4',
    titleKey: 'T5',
    listClassName: 'space-y-3 text-gray-600 flex-grow',
    items: ['p15'],
  },
  {
    className: 'rule-card p-6 flex flex-col',
    icon: 'fas fa-school-circle-xmark text-3xl text-blue-500 mr-4',
    titleKey: 'T6',
    listClassName: 'space-y-3 text-gray-600 flex-grow',
    items: ['p16'],
  },
  {
    className: 'rule-card p-6 bg-blue-50 flex flex-col',
    icon: 'fas fa-exclamation-triangle text-3xl text-yellow-500 mr-4',
    titleKey: 'V',
    listClassName: 'space-y-3 text-gray-700 flex-grow',
    items: ['p17'],
  },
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

  .rule-card {
    transition: transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out;
    background-color: #ffffff;
    border-radius: 0.75rem;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  }

  .rule-card.animate-on-scroll {
    transition: opacity 0.8s ease, transform 0.8s ease, box-shadow 0.3s ease-in-out;
  }

  .rule-card:hover {
    transform: translateY(-8px);
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  }

  .rule-card.is-visible:hover {
    transform: translateY(-8px);
  }

  .hero-icon {
    position: absolute;
    right: 10%;
    top: 50%;
    transform: translateY(-50%);
    font-size: 10rem;
    opacity: 0.05;
    color: #1e3a8a;
    z-index: 1;
    pointer-events: none;
  }

  .rule-card ol li {
    position: relative;
    padding-left: 1.75rem;
    list-style: none;
  }

  .rule-card ol li::before {
    content: "\\f00c";
    font-family: "Font Awesome 6 Free";
    font-weight: 900;
    position: absolute;
    left: 0;
    top: 5px;
    color: #3b82f6;
    font-size: 0.9rem;
  }
`;

export default function RandrPage() {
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
    <div ref={rootRef} className="bg-gray-50 text-gray-800" style={{ overflowX: 'hidden' }}>
      <style>{PAGE_CSS}</style>
      <main className="container mx-auto px-4 py-8 md:py-12">
        <div className="relative bg-white p-8 md:p-12 rounded-lg shadow-lg mb-12 overflow-hidden animate-section animate-on-scroll">
          <i className="fas fa-gavel hero-icon" />
          <div className="relative z-10">
            <h1 className="text-3xl md:text-5xl font-bold text-blue-900 mb-4 animate-title animate-on-scroll" style={{ transitionDelay: '0.2s' }}>{t('rules_title', DICT)}</h1>
            <p className="text-gray-600 max-w-3xl text-lg animate-fade animate-on-scroll" style={{ transitionDelay: '0.5s' }}>
              A guide to maintaining a respectful, disciplined, and productive academic environment for all students at UTYCC.
            </p>
          </div>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {RULES.map(rule => (
            <div key={rule.titleKey} className={`${rule.className} animate-on-scroll`}>
              <div className="flex items-center mb-4">
                <i className={rule.icon} />
                <h2 className="text-xl font-semibold text-blue-900">{t(rule.titleKey, DICT)}</h2>
              </div>
              <ol className={rule.listClassName}>
                {rule.items.map(itemKey => (
                  <li key={itemKey} dangerouslySetInnerHTML={{ __html: t(itemKey, DICT) }} />
                ))}
              </ol>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
