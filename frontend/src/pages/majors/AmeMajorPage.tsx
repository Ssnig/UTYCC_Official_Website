import { type ReactNode } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import AdvantagesSlider from '../../components/AdvantagesSlider';
import SkillCardGrid from '../../components/SkillCardGrid';

const DICT = {
  uni_name: { my: 'နည်းပညာတက္ကသိုလ် (ရတနာပုံဆိုက်ဘာစီးတီး)', en: 'University of Technology (Yatanarpon Cyber City)' },
  major_Title: { my: 'အဆင့်မြင့်ဒြပ်ပစ္စည်းထုတ်လုပ်မှု အင်ဂျင်နီယာ', en: 'Advanced Materials Engineering' },
  major_Description: {
    my: 'နည်းပညာတက္ကသိုလ် (ရတနာပုံဆိုက်ဘာစီးတီး)  ၏ အဆင့်မြင့်ဒြပ်ပစ္စည်းထုတ်လုပ်မှုအင်ဂျင်နီယာဌာန (Faculty of Advanced Materials Engineering - AME) သည် သတ္တုနှင့် သတ္တုစပ်ပစ္စည်းများကို ဒီဇိုင်းရေးဆွဲခြင်းနှင့် ဖွံ့ဖြိုးတိုးတက်စေရန် အခြေခံသိပ္ပံနှင့် နည်းပညာများကို လေ့ကျင့်သင်ကြားပေးသော ဘာသာရပ်တစ်ခုဖြစ်ပါတယ်။ ကျောင်းသား/သူများကို ပစ္စည်းဗေဒ၊ သတ္တုဗေဒ၊ နှင့် အင်ဂျင်နီယာနယ်ပယ်များတွင် အထူးကျွမ်းကျင်မှုများ ရရှိစေရန် ရည်ရွယ်ထားပြီး၊ စက်မှုလုပ်ငန်းများတွင် တီထွင်တိုးတက်မှုတွင် ပါဝင်နိုင်စေရန် လေ့ကျင့်သင်ကြားပေးပါသည်။ ကျောင်းသား/သူများသည် ပစ္စည်း၏ လက္ခဏာများ၊ ပြုပြင်လုပ်ဆောင်နည်းများ၊ နှင့် အသုံးချနည်းများကို နက်နက်ရှိုင်းရှိုင်း နားလည်စေရန်၊ အဆင့်မြင့်ပစ္စည်းများကို ဖန်တီးအသုံးချခြင်းနှင့် စက်မှုလုပ်ငန်းတွင် တီထွင်တိုးတက်မှုတွင် ပါဝင်နိုင်စေရန် လေ့ကျင့်သင်ကြားပါသည်။ ထို့အပြင် ကျောင်းသား/သူများအား မိမိတို့ အထူးပြုလေ့လာသည့် ပစ္စည်းနည်းပညာနှင့် ပတ်သက်သည့် နောက်ဆုံးပေါ် သိပ္ပံနှင့် နည်းပညာများကို သင်ယူနိုင်ရန် လေ့ကျင့်သင်ကြားပါသည်။',
    en: 'The Faculty of Advanced Materials Engineering (AME) at the University of Technology (Yatanarpon Cyber City) is a discipline that imparts fundamental scientific and technological knowledge for the design and development of metals and alloys. It aims to equip students with specialized expertise in Materials Science, Metallurgy, and Engineering fields, enabling them to participate in the creation and utilization of advanced materials and contribute to innovation in the industrial sector.',
  },
  motto: { my: '"ဒြပ်ပစ္စည်းအင်ဂျင်နီယာ အစွမ်း၊ အင်ဂျင်နီယာလုပ်ငန်းများ အံ့မခန်း။"', en: '"Let’s Improve Engineering Works with the Power of Materials"' },
  objectivesH: { my: 'အဆင့်မြင့်ဒြပ်ပစ္စည်းထုတ်လုပ်မှု အင်ဂျင်နီယာဌာန၏ ရည်ရွယ်ချက်နှင့် တာဝန်များ', en: 'The objectives and responsibilities' },
  objectives: {
    my: 'ပစ္စည်း၏ လက္ခဏာများ၊ ပြုပြင်လုပ်ဆောင်နည်းများ၊ နှင့် အသုံးချနည်းများကို နက်နက်ရှိုင်းရှိုင်း နားလည်စေရန်။ အဆင့်မြင့်ပစ္စည်းများကို ဖန်တီးအသုံးချခြင်းနှင့် စက်မှုလုပ်ငန်းတွင် တီထွင်တိုးတက်မှုတွင် ပါဝင်နိုင်စေရန်။ ပစ္စည်းဗေဒ၊ သတ္တုဗေဒနှင့် အင်ဂျင်နီယာနယ်ပယ်များတွင် အထူးကျွမ်းကျင်မှုများ ရရှိစေရန်။ ကျောင်းသား/သူများကို အလုပ်အကိုင် ရရှိနိုင်စေရန် နှင့် စက်မှုလုပ်ငန်းများတွင် ထိရောက်စွာ လုပ်ကိုင်နိုင်စေရန်။ စသည်တို့ ဖြစ်ပါသည်။ ထို့အပြင် တက်ရောက်လေ့လာမည့် ကျောင်းသား/သူများအား မိမိတို့ အထူးပြုလေ့လာသည့် ပစ္စည်းနည်းပညာနှင့် ပတ်သက်သည့် နောက်ဆုံးပေါ် သိပ္ပံနှင့် နည်းပညာများကို သင်ယူနိုင်ရန် လေ့ကျင့်သင်ကြားပေးမည် ဖြစ်ပါသည်။ AME ဘာသာရပ်သင်တန်းသည် ကျောင်းသား/သူများကို အနာဂတ်အလုပ်အကိုင်မှာသာမက၊ သုတေသန၊ ဖန်တီးတီထွင်မှု နယ်ပယ်တွေမှာပါ အောင်မြင်စွာ ပါဝင်ဆောင်ရွက်နိုင်ရန် ရည်ရွယ်ထားပြီး အဓိကလေ့လာရမည့် အကြောင်းအရာများမှာ အောက်ပါအတိုင်းဖြစ်ပါသည်။',
    en: 'To provide students with a profound understanding of the properties of materials, methods of processing, and applications; to enable them to participate in the creation and utilization of advanced materials and contribute to innovation in the industrial sector; and to acquire specialized expertise in Materials Science, Metallurgy, and Engineering fields. The program also aims to prepare students for employment opportunities and to work effectively in industries. In addition, students will be trained to learn and apply the latest scientific and technological advancements related to their specialization in materials technology. The AME program is designed not only to prepare students for future careers but also to enable them to actively and successfully engage in research and innovation. The main areas of study include the following:',
  },
  matersc_fund: { my: 'ပစ္စည်းဗေဒ အခြေခံကျွမ်းကျင်မှုများ', en: 'Materials Science Fundamentals' },
  matersc_1: { my: 'ပစ္စည်း ဖွဲ့စည်းပုံ နှင့် ဂုဏ်သတ္တိလက္ခဏာများ', en: 'Structure and properties of materials' },
  matersc_2: { my: 'ပစ္စည်းအဆင့်ပြောင်းဇယားများ နှင့် အပူဓာတ်ဗေဒ နိယာမများ', en: 'Phase diagrams and thermodynamics' },
  matersc_3: { my: 'Crystal ဖွဲ့စည်းပုံဗေဒ နှင့် ချို့ယွင်းချက်များ', en: 'Crystallography and defects' },
  metal_alloy: { my: 'သတ္တုဗေဒ လေ့လာမှုများ နှင့် သတ္တုစပ် ဒီဇိုင်းပုံစံများ', en: 'Metallurgy and Alloy Design' },
  metalloy_1: { my: 'ရူပသတ္တုဗေဒ နည်းပညာများ နှင့် မော်ကွန်းသတ္တုဗေဒ လေ့လာမှုများ', en: 'Physical and mechanical metallurgy' },
  metalloy_2: { my: 'အပူသုံး ပြုပြင်လုပ်ငန်းစဉ်များ', en: 'Heat treatment processes' },
  metalloy_3: { my: 'သတ္တုစပ် တီထွင်တိုးတက်မှု နှင့် ဂုဏ်သတ္တိ သတ်မှတ်ချက်များ', en: 'Alloy development and characterization' },
  process_tech: { my: 'ပစ္စည်း ထုတ်လုပ်ပြုပြင် နည်းစနစ်များ', en: 'Materials Processing Techniques' },
  protech_1: { my: 'သတ္တုပုံသွင်းထုတ်လုပ်ခြင်း၊ သံချောထည်ပြုလုပ်ခြင်း နှင့် ဂဟေဆက်ခြင်း', en: 'Casting, forging, and welding' },
  protech_2: { my: 'သတ္တုမှုန့်ဖန်တီးခြင်း နည်းပညာ', en: 'Powder metallurgy' },
  protech_3: { my: 'သတ္တုမျက်နှာပြင်ပြုပြင်ခြင်း နှင့် အလွှာအလှဆင်ခြင်း', en: 'Surface engineering and coatings' },
  advan_m: { my: 'အဆင့်မြင့် ပစ္စည်းများ', en: 'Advanced Materials' },
  advam_1: { my: 'ပေါင်းစပ်ပစ္စည်းများ', en: 'Composite materials' },
  advam_2: { my: 'နာနိုပစ္စည်းများ နှင့် ဇီဝပစ္စည်းများ', en: 'Nanomaterials and biomaterials' },
  advam_3: { my: 'အသုံးချနိုင်သည့်ပစ္စည်းများ နှင့် အထောက်အကူပစ္စည်းများ', en: 'Functional and smart materials' },
  test_char: { my: 'ပစ္စည်း စမ်းသပ်စစ်ဆေးမှုများ နှင့် ဂုဏ်သတ္တိ သတ်မှတ်ချက်များ', en: 'Materials Testing and Characterization' },
  testch_1: { my: 'စက်ယန္တရား စမ်းသပ်နည်းပညာများ', en: 'Mechanical testing methods' },
  testch_2: { my: 'မိုက်ခရိုဖွဲ့စည်းပုံ ခွဲခြမ်းစိတ်ဖြာမှု', en: 'Microstructural analysis' },
  testch_3: { my: 'ရောင်စဉ်ဗေဒနည်းပညာ နှင့် မိုက်ခရိုဖွဲ့စည်းမှု စစ်ဆေးနည်းများ', en: 'Spectroscopy and microscopy techniques' },
  applic_me: { my: 'ဒြပ်ပစ္စည်းထုတ်လုပ်ခြင်းနည်းပညာကို အသုံးချမှုများ', en: 'Applications of Materials Engineering' },
  applic_1: { my: 'အင်ဂျင်နီယာ အသုံးချမှုများအတွက် ပစ္စည်းရွေးချယ်မှု', en: 'Materials selection for engineering applications' },
  applic_2: { my: 'သံချေးစားမှု လုပ်ငန်းစဉ်များ နှင့် ပျက်စီးယွင်းယိုင်မှု', en: 'Corrosion and degradation mechanisms' },
  applic_3: { my: 'တာရှည်တည်တံ့ ပစ္စည်းများ နှင့် ပြန်လည်အသုံးချ နည်းပညာများ', en: 'Sustainable materials and recycling' },
  labs_heading: { my: 'သင်ယူလေ့လာနိုင်မည့် နေရာများ', en: 'Where You Can Learn' },
  labs_intro: {
    my: 'အဆင့်မြင့်ဒြပ်ပစ္စည်းထုတ်လုပ်မှု အင်ဂျင်နီယာဌာနသည် ကျောင်းသား/သူများအား သက်ဆိုင်ရာ နည်းပညာကျွမ်းကျင်မှုများ တိုးတက်စေရန်နှင့် လက်တွေ့ကျကျ သုတေသနလုပ်ငန်းများ ပြုလုပ်နိုင်စေရန် စမ်းသပ်ခန်းများ (Laboratories) တည်ဆောက်ထားပါသည်။',
    en: 'In the Department of Advanced Materials Engineering, laboratories have been established to allow students to enhance their relevant technical expertise and to conduct practical research activities.',
  },
  tap: { my: 'ကျွမ်းကျင်မှုတစ်ခု၏ အသေးစိတ်ဖော်ပြချက်များကို ကြည့်ရန် နှိပ်ပါ။', en: 'Hover over or tap a skill to see a brief description' },
  test_lab: { my: 'ပစ္စည်း စမ်းသပ်စစ်ဆေးခန်း', en: 'Materials Testing Lab' },
  metallo_lab: { my: 'သတ္တုဖွဲ့စည်းပုံ စမ်းသပ်လေ့လာခန်း', en: 'Metallography Lab' },
  process_lab: { my: 'ပစ္စည်းပြုပြင်ထုတ်လုပ်မှု စမ်းသပ်ခန်း', en: 'Materials Processing Lab' },
  surfana_lab: { my: 'သတ္တုမျက်နှာပြင် စမ်းသပ်လေ့လာခန်း', en: 'Surface Analysis Lab' },
  char_lab: { my: 'ပစ္စည်းဂုဏ်သတ္တိ စစ်ဆေးခန်း', en: 'Characterization Lab' },
  advantagesH: { my: 'ဘွဲ့ကြိုသင်တန်းပြီးနောက် သင်ယူရရှိမည့် အကျိုးကျေးဇူးများ', en: 'What You Will Learn After B.E. Course' },
  advan_intro: {
    my: 'ကျွန်ုပ်တို့၏ အင်ဂျင်နီယာဘွဲ့ သင်ရိုးညွှန်းတမ်းကို လက်တွေ့အသက်မွေးဝမ်းကျောင်းလောကတွင် အသုံးချနိုင်စေရန် အဓိကအားသာချက်များဖြင့် ပြုစုထားပါသည်။',
    en: 'Our Bachelor of Engineering curriculum is designed to prepare you for the real world with these key advantages.',
  },
  advan_1: { my: 'လေယာဉ်ဖွဲ့စည်းမှု နည်းပညာ အတွေ့အကြုံများ', en: 'Aircraft Design Knowledge' },
  advan_2: { my: 'လေဝင်လေထွက် နည်းဗေဒနှင့် ပျံသန်းမှုစနစ်များ', en: 'Aerodynamics and Flight Mechanics' },
  advan_3: { my: 'လေယာဉ်ထိန်းသိမ်းမှု နည်းပညာ အတွေ့အကြုံများ', en: 'Aircraft Maintenance Skills' },
  advan_4: { my: 'လေယာဉ်အီလက်ထရောနစ်စနစ် သိမြင်နားလည်မှု', en: 'Avionics System Understanding' },
  advan_5: { my: 'လေယာဉ်မော်တာနှင့် စွမ်းအားစနစ် သိမြင်နားလည်မှု', en: 'Propulsion System Knowledge' },
  advan_6: { my: 'ဖွဲ့စည်းပုံစမ်းသပ်မှု နှင့် သတ္တု/ပစ္စည်း အင်ဂျင်နီယာ နည်းပညာများ', en: 'Structural Analysis and Materials Skills' },
  advan_7: { my: 'စိန်ခေါ်မှုပြဿနာများ ဖြေရှင်းနည်း နှင့် နည်းပညာတီထွင်မှု', en: 'Problem-Solving and Innovation' },
  advan_8: { my: 'ကွန်ပျူတာကူညီဒီဇိုင်း နှင့် နမူနာထုတ်လုပ်ကျွမ်းကျင်မှု', en: 'CAD and Simulation Proficiency' },
  advan_9: { my: 'အဖွဲ့နှင့် ပူးပေါင်းဆောင်ရွက်နိုင်မှု နှင့် ဆက်သွယ်နိုင်မှု', en: 'Teamwork and Communication Skills' },
  advan_10: { my: 'လုံခြုံရေးနှင့် စည်းမျဉ်းဥပဒေလိုက်နာမှု', en: 'Safety and Regulatory Compliance' },
  jobs_heading: { my: 'အလုပ်အကိုင် လမ်းကြောင်းများနှင့် အခွင့်အလမ်းများ', en: 'Career Paths & Job Opportunities' },
  jobs_info: {
    my: 'ပစ္စည်းဗေဒ နှင့် သတ္တုဗေဒဘွဲ့ (B.E. Materials and Metallurgy) ရရှိသူများသည် အပြည်ပြည်ဆိုင်ရာ လေယာဉ် MRO ပံ့ပိုးသူများ၊ လေယာဉ်ကိုင်တွယ်ခြင်းနှင့် မြေပြင်ပံ့ပိုးဝန်ဆောင်မှုကုမ္ပဏီများ၊ လေကြောင်းသင်တန်းနှင့် ပံ့ပိုးဝန်ဆောင်မှုပေးသူများ၊ လေကြောင်းလိုင်းများနှင့် MRO လုပ်ငန်းများ စသည်တို့တွင် အလုပ်လုပ်ကိုင်နိုင်ပါသည်။',
    en: 'Graduates with a B.E. Materials and Metallurgy can work in International Aircraft MRO Providers, Aircraft Handling & Ground Support Service Companies, Aviation Training & Support Services Providers, Airlines & MRO Operators, and so on.',
  },
  job_1: { my: 'B1/B2 လေယာဉ် ပြုပြင်ထိန်းသိမ်းရေး အင်ဂျင်နီယာ', en: 'B1 or B2 Aircraft Maintenance Engineer' },
  job_2: { my: 'လေယာဉ်ပြုပြင်ထိန်းသိမ်းမှု နည်းပညာရှင် / ယန္တရားအင်ဂျင်နီယာ', en: 'Aircraft Technician / Mechanic' },
  job_3: { my: 'MRO လိုင်း ပြုပြင်ထိန်းသိမ်းရေး အင်ဂျင်နီယာ', en: 'MRO Line Maintenance Engineer' },
  job_4: { my: 'ပြုပြင်ထိန်းသိမ်းမှု လုပ်ငန်းစီမံခန့်ခွဲခြင်း အင်ဂျင်နီယာ', en: 'Maintenance Operation Control Engineer' },
  job_5: { my: 'ကိရိယာ အတိုင်းအတာချိန်ညှိခြင်း နှင့် စမ်းသပ်မှု နည်းပညာရှင်', en: 'Calibration & Testing Technician' },
  job_6: { my: 'မြေပြင် လေယာဉ်ပံ့ပိုး နည်းပညာရှင်', en: 'Ground Support & Ramp Technician' },
  job_7: { my: 'လေယာဉ်အီလက်ထရောနစ် နည်းပညာရှင်', en: 'Avionics Maintenance Engineer' },
  job_8: { my: 'အရည်အသွေး စစ်ဆေးရေး နှင့် လေယာဉ်လုံခြုံရေး စစ်ဆေးသူ', en: 'Quality Assurance / Airworthiness Inspector' },
  job_9: { my: 'လေယာဉ်ပြုပြင်ထိန်းသိမ်းမှု စီမံခန့်ခွဲသူ', en: 'Hangar Maintenance Supervisor' },
  job_10: { my: 'လိုင်စင်နှင့် လေယာဉ်လုံခြုံရေး စာရွက်စာတမ်း တာဝန်ရှိသူ', en: 'Licensing & Airworthiness Documentation Officer' },
};

const ICON_ATOM = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
  </svg>
);
const ICON_LAYERS = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
  </svg>
);
const ICON_SEARCH = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const TOPIC_CARDS: { iconBg: string; titleKey: string; itemKeys: string[]; icon: ReactNode }[] = [
  { iconBg: 'bg-blue-500', titleKey: 'matersc_fund', itemKeys: ['matersc_1', 'matersc_2', 'matersc_3'], icon: ICON_ATOM },
  { iconBg: 'bg-green-500', titleKey: 'metal_alloy', itemKeys: ['metalloy_1', 'metalloy_2', 'metalloy_3'], icon: ICON_LAYERS },
  { iconBg: 'bg-purple-500', titleKey: 'process_tech', itemKeys: ['protech_1', 'protech_2', 'protech_3'], icon: ICON_LAYERS },
  { iconBg: 'bg-yellow-500', titleKey: 'advan_m', itemKeys: ['advam_1', 'advam_2', 'advam_3'], icon: ICON_ATOM },
  { iconBg: 'bg-red-500', titleKey: 'test_char', itemKeys: ['testch_1', 'testch_2', 'testch_3'], icon: ICON_SEARCH },
  { iconBg: 'bg-indigo-500', titleKey: 'applic_me', itemKeys: ['applic_1', 'applic_2', 'applic_3'], icon: ICON_ATOM },
];

const SKILLS = [
  { iconBg: 'bg-blue-500', icon: ICON_ATOM, titleKey: 'test_lab', description: 'materials များ၏ physical နှင့် mechanical အားဖြင့် တည်ငြိမ်မှု၊ ပြောင်းလဲမှုများကို စမ်းသပ်လေ့လာရန်။' },
  { iconBg: 'bg-green-500', icon: ICON_SEARCH, titleKey: 'metallo_lab', description: 'သတ္တုပစ္စည်းများ၏ internal structure ကို microscope ဖြင့် ကြည့်ရှုစစ်ဆေးနိုင်ရန်။' },
  { iconBg: 'bg-yellow-500', icon: ICON_LAYERS, titleKey: 'process_lab', description: 'ပစ္စည်းများ ပြုလုပ်ခြင်းနှင့် လက်တွေ့ ပြုပြင်ခြင်းများကို လုပ်ဆောင်နိုင်ရန်။' },
  { iconBg: 'bg-purple-500', icon: ICON_SEARCH, titleKey: 'surfana_lab', description: 'ပစ္စည်းမျက်နှာပြင်၏ အတိုင်းအတာများ၊ ပြုပြင်ခြင်းနည်းလမ်းများကို တိကျစွာ စစ်ဆေးနိုင်ရန်။' },
  { iconBg: 'bg-red-500', icon: ICON_ATOM, titleKey: 'char_lab', description: 'ပစ္စည်းတစ်ခုချင်း၏ chemical, physical နှင့် performance ဆိုင်ရာ အသေးစိတ်အချက်အလက်များကို သိရှိလေ့လာနိုင်ရန်။' },
];

const ADVAN_KEYS = ['advan_1', 'advan_2', 'advan_3', 'advan_4', 'advan_5', 'advan_6', 'advan_7', 'advan_8', 'advan_9', 'advan_10'];
const JOB_KEYS = ['job_1', 'job_2', 'job_3', 'job_4', 'job_5', 'job_6', 'job_7', 'job_8', 'job_9', 'job_10'];

export default function AmeMajorPage() {
  const { t } = useLanguage();

  return (
    <>
      <div className="w-full max-w-7xl bg-white rounded-2xl shadow-xl overflow-hidden mx-auto mt-8">
        <div className="md:flex">
          <div className="md:shrink-0">
            <img className="h-48 w-full object-cover md:h-full md:w-48" src="/Img/logo/AME_updated.jpg" alt="Advanced Materials Engineering" />
          </div>
          <div className="p-8">
            <div className="uppercase tracking-wide text-sm text-indigo-500 font-semibold">{t('uni_name', DICT)}</div>
            <h2 className="block mt-1 text-lg leading-tight font-medium text-black">{t('major_Title', DICT)}</h2>
            <p className="mt-2 text-slate-500">{t('major_Description', DICT)}</p>
          </div>
        </div>
      </div>

      <header className="mb-12 rounded-3xl overflow-hidden shadow-2xl py-4">
        <div className="relative h-96">
          <img src="/Img/utycc_buildings/lab5.JPG" alt="UTYCC Advanced Materials Lab" className="absolute inset-0 w-full h-full object-cover brightness-75" />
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
        <p className="text-center text-lg text-gray-600 mb-12 max-w-3xl mx-auto">{t('labs_intro', DICT)}</p>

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
