import { type ReactNode } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import AdvantagesSlider from '../../components/AdvantagesSlider';
import SkillCardGrid from '../../components/SkillCardGrid';

const DICT = {
  uni_name: { my: 'နည်းပညာတက္ကသိုလ် (ရတနာပုံဆိုက်ဘာစီးတီး)', en: 'University of Technology (Yatanarpon Cyber City)' },
  major_title: { my: 'တိကျစက်ပစ္စည်းထုတ်လုပ်မှု အင်ဂျင်နီယာ', en: 'Mechanical Precision and Automation Engineering' },
  major_description: {
    my: 'နည်းပညာတက္ကသိုလ် (ရတနာပုံဆိုက်ဘာစီးတီး)  ၏ တိကျစက်ပစ္စည်းထုတ်လုပ်မှုအင်ဂျင်နီယာဌာန (Faculty of Precision Engineering - PrE) သည် တိကျမှန်ကန်သော စက်ပစ္စည်းများ၊ စက်ပစ္စည်းအစိတ်အပိုင်းများကို ဒီဇိုင်းရေးဆွဲခြင်း၊ ထုတ်လုပ်ခြင်းနှင့် အလိုအလျောက်ထိန်းချုပ်စနစ်များ ဖန်တီးခြင်းကို အဓိကထား သင်ကြားပေးသော ဘာသာရပ်တစ်ခုဖြစ်သည်။',
    en: 'The Department of Precision Engineering (PrE) at the University of Technology (Yatanarpon Cyber City) focuses on the design, manufacturing, and creation of automated control systems for precise machinery and components.',
  },
  motto: { my: '"ကျွန်ုပ်တို့၏ တိကျမှန်ကန်မှုက သင့်အတွက် အားသာချက်ဖြစ်စေသည်။"', en: '"Our Precision is Your Advantages"' },
  objectivesH: { my: 'တိကျစက်ပစ္စည်းထုတ်လုပ်မှု အင်ဂျင်နီယာဌာန၏ ရည်ရွယ်ချက်နှင့် တာဝန်များမှာ', en: 'The objectives and responsibilities' },
  objectives: {
    my: 'တိကျမှန်ကန်မှု မြင့်မားသည့် ထုတ်ကုန်များ၊ စက်ပစ္စည်းများအတွက် ဒီဇိုင်းရေးဆွဲနိုင်စွမ်း ရရှိစေရန်။ အလိုအလျောက်ထိန်းချုပ်မှုစနစ်များ (control systems in automation) နှင့် ဆိုင်သော ပြဿနာများကို နားလည်ပြီး ဖြေရှင်းနိုင်စွမ်း ရရှိစေရန်။ လျှပ်စစ်စွမ်းအင် အသုံးစရိတ်၊ AC/DC မော်တော် အမျိုးအစားမျိုးစုံ၏ လည်ပတ်မှု မောင်းနှင်စနစ်များနှင့် စက်ရုံ အလိုအလျောက် လုပ်ငန်းစဉ်များအတွက် လိုအပ်သည့် လည်ပတ်မှု အခြေအနေ ထိန်းသိမ်းခြင်းဆိုင်ရာ ပြဿနာများကို နားလည်စေရန်။ တိကျစက်ပစ္စည်းထုတ်လုပ်မှု အင်ဂျင်နီယာကဏ္ဍ တွင် အနာဂတ် စိန်ခေါ်မှုများကို ရင်ဆိုင်နိုင်စေရန်။ တိကျစက်ပစ္စည်းထုတ်လုပ်မှူ အင်ဂျင်နီယာမေဂျာ ဘာသာရပ်သင်တန်း သည် ကျောင်းသား/သူများကို ထုတ်ကုန်နှင့် လုပ်ငန်းစဉ်များကို အလွန်တိကျမှန်ကန်မှုလိုအပ်သော Ultraprecision မှ အရည်အသွေးမြင့် Mass Production အထိ အကျိုးကျေးဇူး အများအပြား ရရှိနိုင်စေရန် ရည်ရွယ်ထားပြီး၊ အဓိက လေ့လာရမည့် အကြောင်းအရာများမှာ အောက်ပါအတိုင်း ဖြစ်ပါသည်။',
    en: 'To develop the ability to design products and machinery with high precision. To understand and solve problems related to automation control systems. To comprehend issues concerning electric energy consumption, the operation of various types of AC/DC motors, and the necessary operating conditions for automated factory processes. To prepare students to face future challenges in the field of precision machinery manufacturing engineering.',
  },
  fund_pre: { my: 'တိကျစက်ပစ္စည်းအင်ဂျင်နီယာ အခြေခံများ', en: 'Fundamentals of Precision Engineering' },
  fdpre_1: { my: 'တိကျမှန်ကန်စွာ တိုင်းတာမှု အခြေခံ', en: 'Introduction to precision measurement' },
  fdpre_2: { my: 'တိကျမှုနှင့် ချိန်ညှိမူ', en: 'Tolerances and fits' },
  fdpre_3: { my: 'တိုင်းတာဗေဒ အခြေခံအကြောင်းအရာများ', en: 'Metrology principles' },
  design_manu: { my: 'စက်မှုဒီဇိုင်းနှင့် ထုတ်လုပ်မှု', en: 'Mechanical Design and Manufacturing' },
  dgmanu_1: { my: 'တိကျစက်ယန္တရား ဒီဇိုင်းရေးဆွဲမှု', en: 'Precision machine design' },
  dgmanu_2: { my: 'တိကျအစိတ်အပိုင်းများအတွက် ထုတ်လုပ်မှုနည်းလမ်းများ', en: 'Manufacturing processes for high-accuracy components' },
  dgmanu_3: { my: 'ကွန်ပျူတာနည်းပညာဖြင့် စက်ပစ္စည်း အလိုအလျောက်ထိန်းချုပ်ခြင်း နည်းပညာ နှင့် ကိရိယာထုတ်လုပ်မှု', en: 'CNC machining and tooling' },
  measure_in: { my: 'တိုင်းတာခြင်းနှင့် ကိရိယာများ', en: 'Measurement and Instrumentation' },
  measure_1: { my: 'တိကျမှန်ကန်မှု အတိုင်းအတာပစ္စည်းများ', en: 'Precision measurement instruments' },
  measure_2: { my: 'အာရုံခံကိရိယာများ နှင့် လျှပ်စစ်-မက်ကန်နစ် အပြောင်းအလဲကိရိယာများ', en: 'Sensors and transducers' },
  measure_3: { my: 'ကိရိယာချိန်ညှိခြင်း နည်းဗျူဟာများ', en: 'Calibration techniques' },
  auto_contr: { my: 'အလိုအလျောက်စနစ် နှင့် ထိန်းချုပ်ရေးစနစ်များ', en: 'Automation and Control Systems' },
  auto_1: { my: 'အလိုအလျောက်ထုတ်လုပ်ရေးစနစ်များ', en: 'Automated manufacturing systems' },
  auto_2: { my: 'ထိန်းချုပ်ရေးသီအိုရီ နှင့် အသုံးချမှုများ', en: 'Control theory and applications' },
  auto_3: { my: 'ရိုဘော့နည်းပညာ (Robotics) အခြေခံများ', en: 'Robotics basics' },
  material_sur: { my: 'ပစ္စည်းဗေဒ နှင့် မျက်နှာပြင် အင်ဂျင်နီယာ', en: 'Materials Science and Surface Engineering' },
  materials: { my: 'တိကျမှန်ကန်မှုကို သက်ရောက်စေသော ပစ္စည်းဂုဏ်သတ္တိများ', en: 'Material properties affecting precision' },
  surface: { my: 'မျက်နှာပြင် ပြင်ဆင်ခြင်း နှင့် ထိန်းသိမ်းပြုပြင်ခြင်း နည်းပညာများ', en: 'Surface finishing and treatment techniques' },
  cad_cam: { my: 'ကွန်ပျူတာကူညီဒီဇိုင်းနှင့် ထုတ်လုပ်မှု (CAD/CAM)', en: 'Computer-Aided Design and Manufacturing (CAD/CAM)' },
  cad: { my: 'CAD မော်ဒယ်ရေးဆွဲခြင်း', en: 'CAD modeling' },
  cam: { my: 'တိကျစက်ထည်လုပ်ခြင်းအတွက် CAM ပရိုဂရမ်ရေးဆွဲခြင်း', en: 'CAM programming for precision machining' },
  qual_statis: { my: 'အရည်အသွေးအာမခံနှင့် စာရင်းအချက်အလက်အခြေပြု လုပ်ငန်းစဉ် ထိန်းချုပ်မှု', en: 'Quality Assurance and Statistical Process Control' },
  quality: { my: 'အရည်အသွေး ထိန်းချုပ်မှုနည်းလမ်းများ', en: 'Quality control methods' },
  statis: { my: 'ထုတ်လုပ်မှုလုပ်ငန်းစဉ်များအတွက် စာရင်းအချက်အလက် ချဲ့ထွင်စိစစ်မှု', en: 'Statistical analysis for manufacturing processes' },
  micro_nano: { my: 'မိုက်ခရိုစနစ်များ နှင့် နာနိုနည်းပညာ', en: 'Microsystems and Nanotechnology' },
  micro: { my: 'မိုက်ခရိုစနစ်ထုတ်လုပ်မှု နည်းလမ်းများ', en: 'Microfabrication techniques' },
  nano: { my: 'တိကျထုတ်လုပ်မှူတွင် နာနိုနည်းပညာ အသုံးချမှုများ', en: 'Applications of nanotechnology in precision engineering' },
  lab_work: { my: 'လက်တွေ့ အလုပ်ရုံ လေ့ကျင့်ခန်းများ', en: 'Practical Laboratory Work' },
  hands_on: { my: 'တိကျကိရိယာများနှင့် ထုတ်လုပ်ရေးပစ္စည်းများကို လက်တွေ့အသုံးပြု၍ လေ့ကျင့်ခန်း', en: 'Hands-on experience with precision instruments and manufacturing equipment' },
  real_w: { my: 'လက်တွေ့လုပ်ငန်းအစီအစဉ် ဆောင်ရွက်မှု', en: 'Real-world project implementation' },
  labs_heading: { my: 'သင်ယူလေ့လာနိုင်မည့် နေရာများ', en: 'Where You Can Learn' },
  lab_intro: {
    my: 'တိကျစက်ပစ္စည်းထုတ်လုပ်မှု အင်ဂျင်နီယာဌာနသည် စက်မှုလုပ်ငန်းများတွင် လိုအပ်သော တိကျမှုနှင့် အလိုအလျောက်စနစ်နည်းပညာများကို လက်တွေ့ကျကျ သင်ယူနိုင်ရန် စမ်းသပ်ခန်းများ (Laboratories) တည်ဆောက်ထားပါသည်။',
    en: 'In the Department of Precision Engineering, Laboratories have been established to allow students to gain practical knowledge of the precision and automation technologies required in industrial operations.',
  },
  tap: { my: 'ကျွမ်းကျင်မှုတစ်ခု၏ အသေးစိတ်ဖော်ပြချက်များကို ကြည့်ရန် နှိပ်ပါ။', en: 'Hover over or tap a skill to see a brief description' },
  metro_lab: { my: 'တိုင်းတာဗေဒ စမ်းသပ်ခန်း', en: 'Metrology Laboratory' },
  mech_lab: { my: 'စက်မှု ထုတ်လုပ်မှု စမ်းသပ်ခန်း', en: 'Mechanical Manufacturing Laboratory' },
  autocon_lab: { my: 'အလိုအလျောက်လုပ်ငန်း နှင့် ထိန်းချုပ်ရေး စမ်းသပ်ခန်း', en: 'Automation and Control Laboratory' },
  matesur_lab: { my: 'ပစ္စည်းဗေဒ နှင့် မျက်နှာပြင် အင်ဂျင်နီယာ စမ်းသပ်ခန်း', en: 'Materials and Surface Engineering Laboratory' },
  cadcam_lab: { my: 'ကွန်ပျူတာ အခြေပြု မော်ဒယ်နှင့် အလိုအလျောက်ထုတ်လုပ်မှု စမ်းသပ်ခန်း', en: 'CAD/CAM Laboratory' },
  qual_lab: { my: 'အရည်အသွေး ထိန်းချုပ်စစ်ဆေးမှု စမ်းသပ်ခန်း', en: 'Quality Control Laboratory' },
  advantagesH: { my: 'ဘွဲ့ကြိုသင်တန်းပြီးနောက် သင်ယူရရှိမည့် အကျိုးကျေးဇူးများ', en: 'What You Will Learn After B.E. Course' },
  advan_intro: {
    my: 'ကျွန်ုပ်တို့၏ အင်ဂျင်နီယာဘွဲ့ သင်ရိုးညွှန်းတမ်းကို လက်တွေ့အသက်မွေးဝမ်းကျောင်းလောကတွင် အသုံးချနိုင်စေရန် အဓိကအားသာချက်များဖြင့် ပြုစုထားပါသည်။',
    en: 'Our Bachelor of Engineering curriculum is designed to prepare you for the real world with these key advantages.',
  },
  advan_1: { my: 'စက်ပစ္စည်းဒီဇိုင်း တိကျကျွမ်းကျင်မှု', en: 'Accurate Mechanical Design Skills' },
  advan_2: { my: 'အလိုအလျောက်စနစ် တီထွင်ဖန်တီးနိုင်မှု', en: 'Automation System Development' },
  advan_3: { my: 'ထုတ်ကုန်အရည်အသွေး စောင့်ကြည့်နှင့် အာမခံမှု', en: 'Quality Control and Assurance' },
  advan_4: { my: 'ပြဿနာဖြေရှင်းနိုင်မှု နှင့် ဆန်းသစ်တီထွင်နိုင်မှု', en: 'Problem-Solving and Innovation' },
  advan_5: { my: 'သုတေသန နှင့် ဖွံ့ဖြိုးတိုးတက်ရေး အတတ်ပညာ', en: 'Research and Development Skills' },
  advan_6: { my: 'ကွန်ပျူတာကူညီ ဒီဇိုင်းနှင့် ထုတ်လုပ်မှု ကျွမ်းကျင်မှု', en: 'CAD/CAM Proficiency' },
  advan_7: { my: 'ပစ္စည်းနှင့် မျက်နှာပြင် နည်းပညာ နားလည်မှု', en: 'Material Science Understanding' },
  advan_8: { my: 'အဖွဲ့လိုက် လုပ်ဆောင်နိုင်မှုနှင့် ဆက်ဆံရေး ကျွမ်းကျင်မှု', en: 'Teamwork and Communication' },
  advan_9: { my: 'လက်တွေ့လေ့ကျင့်မှု အတွေ့အကြုံများ', en: 'Practical Hands-On Experience' },
  advan_10: { my: 'အလုပ်သမားကျင့်ဝတ်များ နှင့် စည်းမျဉ်းစံချိန်များ', en: 'Professional Ethics and Standards' },
  jobs_heading: { my: 'အလုပ်အကိုင် လမ်းကြောင်းများနှင့် အခွင့်အလမ်းများ', en: 'Career Paths & Job Opportunities' },
  jobs_info: {
    my: 'စက်မှုတိကျမှန်ကန်မှု နှင့် အလိုအလျောက်စနစ် အင်ဂျင်နီယာဘွဲ့ (B.E. Mechanical Precision and Automation) ရရှိသူများသည် စက်မှုအလိုအလျောက်လုပ်ငန်းကုမ္ပဏီများ၊ စားသုံးကုန်ထုတ်လုပ်သူများ၊ ယာဉ်စက်မှုလုပ်ငန်းကုမ္ပဏီများ၊ တိကျမှန်ကန်မှုကိရိယာ နှင့် ပစ္စည်းထုတ်လုပ်ခြင်းများ စသည်တို့တွင် အလုပ်လုပ်နိုင်ပါသည်။',
    en: 'Graduates with a B.E. in Mechanical Precision and Automation can work in Industrial Automation firms, Consumer Goods manufacturers, Automotive industry companies, Precision Tool and Equipment manufacturers, and similar organizations.',
  },
  job_1: { my: 'စက်မှုလုပ်ငန်းထုတ်လုပ်မှု အင်ဂျင်နီယာ', en: 'Manufacturing Engineer' },
  job_2: { my: 'ထုတ်ကုန်အရည်အသွေး စောင့်ကြည့်အင်ဂျင်နီယာ', en: 'Quality Assurance Engineer' },
  job_3: { my: 'အလိုအလျောက်စနစ် အင်ဂျင်နီယာ', en: 'Automation Engineer' },
  job_4: { my: 'စက်မှုထုတ်လုပ်မှု စီမံခန့်ခွဲ အင်ဂျင်နီယာ', en: 'Production Engineer' },
  job_5: { my: 'စက်ပစ္စည်း ပြုပြင်ထိန်းသိမ်းမှု အင်ဂျင်နီယာ', en: 'Maintenance Engineer' },
  job_6: { my: 'လုပ်ငန်းစီမံခန့်ခွဲမှု အင်ဂျင်နီယာ', en: 'Project Engineer' },
  job_7: { my: 'နည်းပညာဆိုင်ရာ စီမံခန့်ခွဲသူ', en: 'Technical Officer' },
  job_8: { my: 'ထုတ်လုပ်မှုလုပ်ငန်းစဉ် အင်ဂျင်နီယာ', en: 'Process Engineer' },
  job_9: { my: 'သုတေသနနှင့် ဖွံ့ဖြိုးတိုးတက်ရေး အင်ဂျင်နီယာ', en: 'Research and Development Engineer' },
  job_10: { my: 'စက်ပစ္စည်းတိုင်းတာချိန်ညှိ အင်ဂျင်နီယာ', en: 'Calibration Engineer' },
};

const ICON_RULER = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
const ICON_GEAR = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);
const ICON_CUBE = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
  </svg>
);

const TOPIC_CARDS: { iconBg: string; titleKey: string; itemKeys: string[]; icon: ReactNode }[] = [
  { iconBg: 'bg-blue-500', titleKey: 'fund_pre', itemKeys: ['fdpre_1', 'fdpre_2', 'fdpre_3'], icon: ICON_RULER },
  { iconBg: 'bg-green-500', titleKey: 'design_manu', itemKeys: ['dgmanu_1', 'dgmanu_2', 'dgmanu_3'], icon: ICON_GEAR },
  { iconBg: 'bg-purple-500', titleKey: 'measure_in', itemKeys: ['measure_1', 'measure_2', 'measure_3'], icon: ICON_RULER },
  { iconBg: 'bg-yellow-500', titleKey: 'auto_contr', itemKeys: ['auto_1', 'auto_2', 'auto_3'], icon: ICON_GEAR },
  { iconBg: 'bg-red-500', titleKey: 'material_sur', itemKeys: ['materials', 'surface'], icon: ICON_CUBE },
  { iconBg: 'bg-indigo-500', titleKey: 'cad_cam', itemKeys: ['cad', 'cam'], icon: ICON_CUBE },
  { iconBg: 'bg-teal-500', titleKey: 'qual_statis', itemKeys: ['quality', 'statis'], icon: ICON_RULER },
  { iconBg: 'bg-orange-500', titleKey: 'micro_nano', itemKeys: ['micro', 'nano'], icon: ICON_CUBE },
  { iconBg: 'bg-pink-500', titleKey: 'lab_work', itemKeys: ['hands_on', 'real_w'], icon: ICON_GEAR },
];

const SKILLS = [
  { iconBg: 'bg-blue-500', icon: ICON_RULER, titleKey: 'metro_lab', description: 'Precision measurement tools and instruments အသုံးပြုပြီး အတိုင်းအတာတိုင်းတာခြင်း၊ တိကျမှန်ကန်မှုစစ်ဆေးခြင်းများ လေ့ကျင့်ရန်။' },
  { iconBg: 'bg-green-500', icon: ICON_GEAR, titleKey: 'mech_lab', description: 'CNC machines, milling machines, lathe machines စသဖြင့် အမြင့်တိကျစွာ စက်မှုလုပ်ငန်းဆိုင်ရာ ကိရိယာများကို လက်တွေ့အသုံးပြုရန်။' },
  { iconBg: 'bg-yellow-500', icon: ICON_GEAR, titleKey: 'autocon_lab', description: 'Automated system design နှင့် control system များကို စမ်းသပ်၊ လေ့လာရန်။' },
  { iconBg: 'bg-purple-500', icon: ICON_CUBE, titleKey: 'matesur_lab', description: 'Materials testing နှင့် surface finishing နည်းပညာများကို လေ့လာရန်။' },
  { iconBg: 'bg-red-500', icon: ICON_CUBE, titleKey: 'cadcam_lab', description: 'Computer-Aided Design (CAD) နဲ့ Computer-Aided Manufacturing (CAM) software များကို အသုံးပြုပြီး ပရောဂျက်လုပ်ငန်းများ တည်ဆောက်ရန်။' },
  { iconBg: 'bg-indigo-500', icon: ICON_RULER, titleKey: 'qual_lab', description: 'Statistical process control နဲ့ manufacturing quality analysis လုပ်ငန်းများ လေ့ကျင့်ရန်။' },
];

const ADVAN_KEYS = ['advan_1', 'advan_2', 'advan_3', 'advan_4', 'advan_5', 'advan_6', 'advan_7', 'advan_8', 'advan_9', 'advan_10'];
const JOB_KEYS = ['job_1', 'job_2', 'job_3', 'job_4', 'job_5', 'job_6', 'job_7', 'job_8', 'job_9', 'job_10'];

export default function PreMajorPage() {
  const { t } = useLanguage();

  return (
    <>
      <div className="w-full max-w-7xl bg-white rounded-2xl shadow-xl overflow-hidden mx-auto mt-8">
        <div className="md:flex">
          <div className="md:shrink-0">
            <img className="h-48 w-full object-cover md:h-full md:w-48" src="/Img/logo/PrE.png" alt="Precision Engineering" />
          </div>
          <div className="p-8">
            <div className="uppercase tracking-wide text-sm text-indigo-500 font-semibold">{t('uni_name', DICT)}</div>
            <h2 className="block mt-1 text-lg leading-tight font-medium text-black">{t('major_title', DICT)}</h2>
            <p className="mt-2 text-slate-500">{t('major_description', DICT)}</p>
          </div>
        </div>
      </div>

      <header className="mb-12 rounded-3xl overflow-hidden shadow-2xl py-4">
        <div className="relative h-96">
          <img src="/Img/utycc_buildings/lab3.JPG" alt="UTYCC Precision Engineering Lab" className="absolute inset-0 w-full h-full object-cover brightness-75" />
          <div className="relative z-10 flex items-center justify-center h-full bg-black bg-opacity-40">
            <div className="text-center text-white p-4">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-4" style={{ fontFamily: "'Times New Roman', Times, serif" }}>
                Our Motto
              </h1>
              <p className="text-lg sm:text-xl font-light max-w-2xl mx-auto italic">{t('motto', DICT)}</p>
            </div>
          </div>
        </div>
      </header>
      <br />

      <div className="container mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-6">{t('objectivesH', DICT)}</h2>
        <p className="text-center text-lg text-gray-600 mb-12 max-w-3xl px-2 mx-auto">{t('objectives', DICT)}</p>

        <div id="majorsGrid" className="grid gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 py-4">
          {TOPIC_CARDS.map(card => (
            <div key={card.titleKey} className="bg-white rounded-xl shadow-lg p-6 flex flex-col items-center text-center transition-transform duration-300 hover:scale-105 hover:shadow-2xl">
              <div className={`${card.iconBg} text-white rounded-full p-3 mb-4`}>{card.icon}</div>
              <h3 className="text-xl font-bold mb-2">{t(card.titleKey, DICT)}</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-700">
                {card.itemKeys.map(k => (
                  <li key={k} className="font-medium text-lg">{t(k, DICT)}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>

      <div className="container mx-auto mt-16 p-12">
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-6">{t('labs_heading', DICT)}</h2>
        <p className="text-center text-lg text-gray-600 mb-12 max-w-3xl mx-auto">{t('lab_intro', DICT)}</p>

        <SkillCardGrid
          tapText={t('tap', DICT)}
          skills={SKILLS.map(s => ({ iconBg: s.iconBg, icon: s.icon, title: t(s.titleKey, DICT), description: s.description }))}
        />

        <div className="container mx-auto mt-16 p-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-6">{t('advantagesH', DICT)}</h2>
          <p className="text-center text-lg text-gray-600 mb-12 max-w-3xl mx-auto">{t('advan_intro', DICT)}</p>
          <AdvantagesSlider slides={ADVAN_KEYS.map(k => ({ title: t(k, DICT) }))} />
        </div>

        <div className="container mx-auto job-opportunities-section p-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-6">{t('jobs_heading', DICT)}</h2>
          <p className="text-center text-lg text-gray-600 mb-12 max-w-3xl mx-auto">{t('jobs_info', DICT)}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {JOB_KEYS.map(k => (
              <div key={k} className="job-card">
                <h3 className="job-title">{t(k, DICT)}</h3>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
