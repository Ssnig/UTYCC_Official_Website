import { type ReactNode } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import AdvantagesSlider from '../../components/AdvantagesSlider';
import SkillCardGrid from '../../components/SkillCardGrid';

const DICT = {
  uni_name: { my: 'နည်းပညာတက္ကသိုလ် (ရတနာပုံဆိုက်ဘာစီးတီး)', en: 'University of Technology (Yatanarpon Cyber City)' },
  major_title: { my: 'အီလက်ထရောနစ် အင်ဂျင်နီယာ', en: 'Electronics Engineering' },
  major_description: {
    my: 'နည်းပညာတက္ကသိုလ် (ရတနာပုံဆိုက်ဘာစီးတီး)  ၏ အီလက်ထရောနစ်အင်ဂျင်နီယာဌာန (Faculty of Electronics Engineering - EcE) သည် အီလက်ထရောနစ်စနစ်များ၊ ကိရိယာများ၊ ဆက်သွယ်ရေးနည်းပညာများနှင့် Signal Processing စသည့်နယ်ပယ်များကို အခြေခံ၍ ဖန်တီး၊ ပေါင်းဆက်၊ စမ်းသပ်နိုင်ရန် လေ့ကျင့်သင်ကြားပေးသည့် အင်ဂျင်နီယာဘာသာရပ်တစ်ခု ဖြစ်ပါသည်။',
    en: 'The Faculty of Electronics Engineering (EcE) at the University of Technology (Yatanarpon Cyber City) is an engineering discipline that focuses on the study, design, integration, and testing of electronic systems, devices, communication technologies, and signal processing.',
  },
  motto: { my: '"ခေတ်မီဖွံ့ဖြိုးတိုးတက်သော ဘဝအတွက် တီထွင်ဖန်တီးကြပါစို့။"', en: '"Let’s innovate for SMART Living!"' },
  objectivesH: { my: 'အီလက်ထရောနစ်အင်ဂျင်နီယာဌာန၏ ရည်ရွယ်ချက်နှင့် တာဝန်များ', en: 'The objectives and responsibilities' },
  objectives: {
    my: 'အီလက်ထရောနစ်နဲ့ ဆက်သွယ်ရေးနည်းပညာဆိုင်ရာ နည်းပညာများကို အခြေခံပြီး တိုးတက်ကျွမ်းကျင်မှု ရရှိစေရန်။ နေရာတိုင်းတွင် အသုံးပြုနေသော ဆက်သွယ်ရေးစနစ်များ၊ smart system များ တီထွင်ဖန်တီးရာတွင် တက်ကြွစွာ ပါဝင်နိုင်စေရန်။ လုပ်ငန်းခွင်တွင် လိုအပ်သော နည်းပညာဆိုင်ရာ စွမ်းဆောင်ရည်များကို ရရှိပြီး အရည်အချင်းပြည့်စုံသော အင်ဂျင်နီယာများ ဖြစ်လာစေရန်။ နည်းပညာဆိုင်ရာ ပြဿနာများကို ဖြေရှင်းနိုင်စေရန် အတွေးအခေါ် တိုးတက်မှု ဖွံ့ဖြိုးစေရန် ရှာဖွေသုတေသနလုပ်ခြင်း၊ တီထွင်ဖန်တီးခြင်း နဲ့ ပြဿနာတွေကို ကျွမ်းကျင်စွာ ဖြေရှင်းနိုင်စေရန် စသည်တို့ ဖြစ်ပါသည်။ ထို့အပြင် တက်ရောက်လေ့လာမည့် ကျောင်းသား/သူများအား မိမိတို့ အထူးပြုလေ့လာသည့် အီလက်ထရွန်နစ်အင်ဂျင်နီယာကဏ္ဍတွင် စိန်ခေါ်မှုများကို ရင်ဆိုင်နိုင်စေရန် လေ့လာသင်ယူမှုစနစ်ကို တိုးမြှင့်၍ လေ့ကျင့်သင်ကြားပေးမည် ဖြစ်ပါသည်။ အီလက်ထရောနစ်မေဂျာ ဘာသာရပ်သင်တန်းသည် ကျောင်းသား/သူများကို နောက်ဆုံးပေါ်နည်းပညာဖြင့် တီထွင်ဖန်တီးမှုရှိသည့် သုတေသနလှုပ်ရှားမှုများကို ကျွမ်းကျင်စွာ လုပ်ဆောင်နိုင်စေရန် ရည်ရွယ်ထားပြီး အဓိကလေ့လာရမည့် အကြောင်းအရာများမှာ အောက်ပါအတိုင်းဖြစ်ပါသည်။',
    en: 'The program is designed to provide students with foundational knowledge and advanced expertise in electronics and communication technologies. It aims to enable them to actively participate in designing and developing widely used communication systems and smart systems in various contexts. The curriculum ensures that students acquire the technical skills required in the professional workplace, becoming fully qualified and competent engineers. It also emphasizes the development of critical thinking and problem-solving abilities through research, innovation, and practical application of technology-related challenges. Moreover, students will be trained to face challenges in their specialized field of electronics engineering through enhanced learning and practical training systems. The Electronics and Communication Engineering (EcE) program is intended to equip students to carry out research activities with innovation using the latest technologies, with the key topics of study outlined as follows.',
  },
  elec_fundas: { my: 'လျှပ်စစ်နှင့် အီလက်ထရောနစ် နည်းပညာ အခြေခံများ', en: 'Fundamentals of Electronics' },
  fundas_1: { my: 'လျှပ်စစ်စက်ဝိုင်း (Circuit) သီအိုရီ', en: 'Circuit Theory' },
  fundas_2: { my: 'ဒေတာဖွဲ့စည်းပုံများနှင့် အယ်လဂိုရီသမ်များ', en: 'Data Structures & Algorithms' },
  fundas_3: { my: 'အန်နာလော့ဂ် (Analog) အီလက်ထရောနစ်', en: 'Analog Electronics' },
  fundas_4: { my: 'ဒစ်ဂျစ်တယ် အီလက်ထရောနစ်', en: 'Digital Electronics' },
  fundas_5: { my: 'လျှပ်ကူးပစ္စည်း (Semiconductor) နည်းပညာဆိုင်ရာ ပစ္စည်းများ', en: 'Semiconductor Devices' },
  com_systems: { my: 'ကွန်ယက်နှင့် ဆက်သွယ်ရေး စနစ် အခြေခံများ', en: 'Communication Systems' },
  system_1: { my: 'ဆက်သွယ်ရေး စနစ် (Analog + Digital)', en: 'Analog and Digital Communication' },
  system_2: { my: 'ကြိုးမဲ့ ဆက်သွယ်ရေးနည်းပညာ', en: 'Wireless Communication' },
  system_3: { my: 'အော်ပတီကယ် (Optical) နည်းပညာ နှင့် ဆက်သွယ်ရေး', en: 'Optical Communication' },
  system_4: { my: 'ဂြိုဟ်တုနှင့် မိုဘိုင်း ဆက်သွယ်ရေး', en: 'Satellite and Mobile Communication' },
  signal_pro: { my: 'အချက်အလက်နည်းပညာဖြင့် စနစ်များလုပ်ဆောင်ခြင်း', en: 'Signal Processing' },
  sigpro_1: { my: 'အချက်အလက် လမ်းကြောင်းနှင့် စနစ်ဆိုင်ရာ နားလည်မှု', en: 'Signals and Systems' },
  sigpro_2: { my: 'ဒီဂျစ်တယ်အစိတ်အပိုင်းများ သုံး၍ စစ်ဆေးခြင်း', en: 'Digital Signal Processing (DSP)' },
  sigpro_3: { my: 'ပုံရိပ်နှင့် အသံအချက်အလက်များဖြင့် စနစ်များလုပ်ဆောင်ခြင်း', en: 'Image and Audio Processing' },
  micro_emb: { my: 'မိုက်ခရိုစနစ်များ နှင့် ထည့်သွင်းစနစ်များ', en: 'Microprocessors and Embedded Systems' },
  micemb_1: { my: 'မိုက်ခရိုစနစ် နှင့် ကွန်ထရိုလာ ပစ္စည်းဖွဲ့စည်းပုံ', en: 'Microprocessor and Microcontroller Architecture' },
  micemb_2: { my: 'အတွင်းပိုင်းထည့်သွင်းတပ်ဆင်သည့် စနစ် ဖန်တီးမှု', en: 'Embedded System Design' },
  micemb_3: { my: 'အချိန်နှင့်အမျှ လုပ်ဆောင်နိုင်သော စနစ်များ', en: 'Real-Time Systems' },
  control_auto: { my: 'ထိန်းချုပ်မှုနည်းပညာနှင့် စက်မှုအလိုအလျောက်စနစ်များ', en: 'Control Systems and Automation' },
  conauto_1: { my: 'အလိုအလျောက်စနစ် ထိန်းချုပ်မှု အယူအဆ', en: 'Control Theory' },
  conauto_2: { my: 'စက်မှုလုပ်ငန်း အလိုအလျောက်စနစ်', en: 'Industrial Automation' },
  conauto_3: { my: 'Robot နည်းပညာ အခြေခံများ', en: 'Robotics Basics' },
  mag_mcwave: { my: 'လျှပ်စစ်သံလိုက်နှင့် မိုက်ခရိုဝေ့ အင်ဂျင်နီယာနည်းပညာ', en: 'Electromagnetics and Microwave Engineering' },
  magwave_1: { my: 'လျှပ်စစ်သံလိုက်အကျိုးသက်ရောက်မှု အယူအဆ', en: 'Electromagnetic Theory' },
  magwave_2: { my: 'မိုက်ခရိုဝေ့စနစ်ဖန်တီးမှု အင်ဂျင်နီယာနည်းပညာ', en: 'Microwave Engineering' },
  magwave_3: { my: 'အင်တင်နာစနစ် နှင့် လှိုင်းပျံ့နှံ့မှုနည်းပညာ', en: 'Antennas and Wave Propagation' },
  netcom_c: { my: 'ကွန်ယက်ဖွဲ့စည်းမှု နှင့် ကွန်ပျူတာဆက်သွယ်ရေး နည်းပညာ', en: 'Networking and Computer Communication' },
  netcom_1: { my: 'ကွန်ပျူတာကွန်ယက်များ', en: 'Computer Networks' },
  netcom_2: { my: 'ကွန်ယက်ဆက်သွယ်ရေး စည်းမျဉ်းစနစ်များ', en: 'Network Protocols' },
  netcom_3: { my: 'ဒေတာအချက်အလက်များ ဆက်သွယ်ရေး', en: 'Data Communication' },
  labs_pj: { my: 'လက်တွေ့ စမ်းသပ်ခန်းများနှင့် စီမံချက်များ', en: 'Practical Labs and Projects' },
  labpj_1: { my: 'လျှပ်စစ်စက်ဝိုင်း (Circuit) ဒီဇိုင်းနှင့် စမ်းသပ်မှု', en: 'Circuit Design and Testing' },
  labpj_2: { my: 'ဆက်သွယ်ရေး စနစ်ကို လက်တွေ့ အကောင်အထည်ဖော်ခြင်း', en: 'Communication System Implementation' },
  labpj_3: { my: 'ထည့်သွင်းတပ်ဆင်ထားသည့်စနစ် ပါဝင်သော ပရောဂျက်များ', en: 'Embedded System Projects' },
  labs_header: { my: 'သင်ယူလေ့လာနိုင်မည့် နေရာများ', en: 'Where You Can Learn' },
  labs_intro: {
    my: 'အီလက်ထရောနစ်အင်ဂျင်နီယာဌာနတွင် သင်ယူထားသော သီအိုရီများကို လက်တွေ့ကျကျ ပြုလုပ်လေ့လာနိုင်ပြီး အတတ်ပညာပိုင်းတွင် ကျွမ်းကျင်မှုများ တိုးတက်စေရန် စမ်းသပ်ခန်းများ (Laboratories) တည်ဆောက်ထားပါသည်။',
    en: 'In the Department of Electronics Engineering, Laboratories have been established to allow students to practically apply the theories they have learned and to enhance their technical skills and expertise.',
  },
  tap: { my: 'ကျွမ်းကျင်မှုတစ်ခု၏ အသေးစိတ်ဖော်ပြချက်များကို ကြည့်ရန် နှိပ်ပါ။', en: 'Hover over or tap a skill to see a brief description' },
  elec_lab: { my: 'အီလက်ထရောနစ်နည်းပညာ စမ်းသပ်ခန်း', en: 'Electronics Laboratory' },
  comst_lab: { my: 'ဆက်သွယ်ရေး စနစ် စမ်းသပ်ခန်း', en: 'Communication Systems Laboratory' },
  micro_lab: { my: 'မိုက်ခရိုပရိုဆက်ဆာနှင့် မိုက်ခရိုကွန်ထရိုလာ စမ်းသပ်ခန်း', en: 'Microprocessor and Microcontroller Laboratory' },
  dsp_lab: { my: 'အချက်အလက် ဒီဂျစ်တယ် လုပ်ဆောင်မှု နည်းပညာ စမ်းသပ်ခန်း', en: 'Digital Signal Processing Laboratory' },
  netw_lab: { my: 'ကွန်ယက်ဖွဲ့စည်းမှုနည်းပညာ စမ်းသပ်ခန်း', en: 'Networking Laboratory' },
  advantagesH: { my: 'ဘွဲ့ကြိုသင်တန်းပြီးနောက် သင်ယူရရှိမည့် အကျိုးကျေးဇူးများ', en: 'What You Will Learn After B.E. Course' },
  advan_intro: {
    my: 'ကျွန်ုပ်တို့၏ အင်ဂျင်နီယာဘွဲ့ သင်ရိုးညွှန်းတမ်းကို လက်တွေ့အသက်မွေးဝမ်းကျောင်းလောကတွင် အသုံးချနိုင်စေရန် အဓိကအားသာချက်များဖြင့် ပြုစုထားပါသည်။',
    en: 'Our Bachelor of Engineering curriculum is designed to prepare you for the real world with these key advantages.',
  },
  advan_1: { my: 'အီလက်ထရောနစ်စက်ဝိုင်း (Circuit) သဘောတရားနှင့် ဒီဇိုင်း', en: 'Electronic Circuit Theory & Design' },
  advan_2: { my: 'အန်နာလော့ဂ် နှင့် ဒီဂျစ်တယ် အီလက်ထရောနစ် နည်းပညာ', en: 'Analog and Digital Electronics' },
  advan_3: { my: 'ဆက်သွယ်ရေးစနစ်များ နှင့် နည်းပညာများ', en: 'Communication Systems & Technologies' },
  advan_4: { my: 'မိုင်ခရိုပရိုဆက်ဆာ နှင့် မိုင်ခရိုကွန်ထရိုလာ အသုံးချမှုများ', en: 'Microprocessor & Microcontroller Applications' },
  advan_5: { my: 'စစ်ဂနယ်အလုပ်လုပ်ခြင်း နည်းပညာများ', en: 'Signal Processing Techniques' },
  advan_6: { my: 'အီလက်ထရိုမက်ဂနက်တစ် နှင့် မိုင်ခရိုဝေဗ် အင်ဂျင်နီယာ', en: 'Electromagnetic & Microwave Engineering' },
  advan_7: { my: 'ကွန်ပျူတာကွန်ယက်များ နှင့် စည်းမျဉ်းစည်းကမ်းများ', en: 'Computer Networks & Protocols' },
  advan_8: { my: 'လက်တွေ့လေ့ကျင့်ခန်းမှ ကျွမ်းကျင်မှုများ', en: 'Hands-on Laboratory Skills' },
  advan_9: { my: 'အင်ဂျင်နီယာ ပြဿနာ ဖြေရှင်းနည်း', en: 'Engineering Problem Solving' },
  advan_10: { my: 'သုတေသနနှင့် နည်းပညာ အသစ်တီထွင်မှု', en: 'Research and Technological Innovation' },
  job_heading: { my: 'အလုပ်အကိုင် လမ်းကြောင်းများနှင့် အခွင့်အလမ်းများ', en: 'Career Paths & Job Opportunities' },
  job_info: {
    my: 'အီလက်ထရောနစ်အင်ဂျင်နီယာဘွဲ့ (B.E. Electronics Engineering) ရရှိသူများသည် အီလက်ထရောနစ် ထုတ်လုပ်ရေးစက်ရုံများ၊ လူသုံးအီလက်ထရောနစ်ကုမ္ပဏီများ၊ ဆက်သွယ်ရေးကုမ္ပဏီများ၊ အလိုအလျောက်ထိန်းချုပ်မှုစနစ်ဆိုင်ရာ ကုမ္ပဏီများနှင့် လျှပ်စစ်စွမ်းအားနှင့် ဓာတ်အား ကုမ္ပဏီများ စသည်တို့တွင် အလုပ်လုပ်ကိုင်နိုင်ပါသည်။',
    en: 'Graduates with a B.E. in Electronics can work in electronics manufacturing plants, consumer electronics factories, telecommunications companies, automation and control system firms, power and energy companies, and other related organizations.',
  },
  job_1: { my: 'အီလက်ထရောနစ်အင်ဂျင်နီယာ', en: 'Electronics Engineer' },
  job_2: { my: 'ဆက်သွယ်ရေးအင်ဂျင်နီယာ', en: 'Communication Engineer' },
  job_3: { my: 'ကွန်ယက်အင်ဂျင်နီယာ', en: 'Network Engineer' },
  job_4: { my: 'ထည့်သွင်းထားသော (Embedded) စနစ် အင်ဂျင်နီယာ', en: 'Embedded Systems Engineer' },
  job_5: { my: 'ထိန်းချုပ်ရေးစနစ်အင်ဂျင်နီယာ', en: 'Control Systems Engineer' },
  job_6: { my: 'လုပ်ငန်းဌာနဆောင်ရွက်မှုအင်ဂျင်နီယာ', en: 'Field Service Engineer' },
  job_7: { my: 'အရည်အသွေးထိန်းချုပ်မှုအင်ဂျင်နီယာ', en: 'Quality Assurance Engineer' },
  job_8: { my: 'စမ်းသပ်မှုအင်ဂျင်နီယာ (Tester)', en: 'Test Engineer' },
  job_9: { my: 'နည်းပညာအထောက်အပံ့အင်ဂျင်နီယာ', en: 'Technical Support Engineer' },
  job_10: { my: 'သုတေသန နှင့် ဖွံ့ဖြိုးတိုးတက်ရေးအင်ဂျင်နီယာ', en: 'Research and Development Engineer' },
};

const ICON_BOLT = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);
const ICON_SIGNAL = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.14 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
  </svg>
);
const ICON_WAVE = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12h2l2-5 4 10 4-10 2 5h4" />
  </svg>
);
const ICON_CHIP = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
  </svg>
);
const ICON_COG = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const TOPIC_CARDS: { iconBg: string; titleKey: string; itemKeys: string[]; icon: ReactNode }[] = [
  { iconBg: 'bg-blue-500', titleKey: 'elec_fundas', itemKeys: ['fundas_1', 'fundas_2', 'fundas_3', 'fundas_4', 'fundas_5'], icon: ICON_BOLT },
  { iconBg: 'bg-green-500', titleKey: 'com_systems', itemKeys: ['system_1', 'system_2', 'system_3', 'system_4'], icon: ICON_SIGNAL },
  { iconBg: 'bg-purple-500', titleKey: 'signal_pro', itemKeys: ['sigpro_1', 'sigpro_2', 'sigpro_3'], icon: ICON_WAVE },
  { iconBg: 'bg-yellow-500', titleKey: 'micro_emb', itemKeys: ['micemb_1', 'micemb_2', 'micemb_3'], icon: ICON_CHIP },
  { iconBg: 'bg-red-500', titleKey: 'control_auto', itemKeys: ['conauto_1', 'conauto_2', 'conauto_3'], icon: ICON_COG },
  { iconBg: 'bg-indigo-500', titleKey: 'mag_mcwave', itemKeys: ['magwave_1', 'magwave_2', 'magwave_3'], icon: ICON_SIGNAL },
  { iconBg: 'bg-teal-500', titleKey: 'netcom_c', itemKeys: ['netcom_1', 'netcom_2', 'netcom_3'], icon: ICON_SIGNAL },
  { iconBg: 'bg-orange-500', titleKey: 'labs_pj', itemKeys: ['labpj_1', 'labpj_2', 'labpj_3'], icon: ICON_CHIP },
];

const SKILLS = [
  { iconBg: 'bg-blue-500', icon: ICON_BOLT, titleKey: 'elec_lab', description: 'Circuit ဖွဲ့စည်းခြင်း၊ Analog နဲ့ Digital electronic devices များ စမ်းသပ်လေ့လာနိုင်ရန်။' },
  { iconBg: 'bg-green-500', icon: ICON_SIGNAL, titleKey: 'comst_lab', description: 'Communication Systems Laboratory — Analog, Digital Communication systems များကို စမ်းသပ်၊ Simulation လုပ်၍ နားလည်မှုမြင့်စေရန်။' },
  { iconBg: 'bg-yellow-500', icon: ICON_CHIP, titleKey: 'micro_lab', description: 'Microprocessor နှင့် Microcontroller အခြေခံ programming နှင့် စနစ်ဖန်တီးမှုများ လေ့ကျင့်ရန်။' },
  { iconBg: 'bg-purple-500', icon: ICON_WAVE, titleKey: 'dsp_lab', description: 'DSP အစိတ်အပိုင်းများကို လက်တွေ့ထိတွေ့စမ်းသပ်ခြင်း၊ Algorithm များကို လေ့လာရန်။' },
  { iconBg: 'bg-red-500', icon: ICON_SIGNAL, titleKey: 'netw_lab', description: 'Computer network devices များ၊ Protocols စမ်းသပ်သုံးစွဲရန်။' },
];

const ADVAN_KEYS = ['advan_1', 'advan_2', 'advan_3', 'advan_4', 'advan_5', 'advan_6', 'advan_7', 'advan_8', 'advan_9', 'advan_10'];
const JOB_KEYS = ['job_1', 'job_2', 'job_3', 'job_4', 'job_5', 'job_6', 'job_7', 'job_8', 'job_9', 'job_10'];

export default function EceMajorPage() {
  const { t } = useLanguage();

  return (
    <>
      <div className="w-full max-w-7xl bg-white rounded-2xl shadow-xl overflow-hidden mx-auto mt-8">
        <div className="md:flex">
          <div className="md:shrink-0">
            <img className="h-48 w-full object-cover md:h-full md:w-48" src="/Img/logo/EcE.jpg" alt="Electronics Engineering" />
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
          <img src="/Img/utycc_buildings/lab3.JPG" alt="UTYCC Electronics Lab" className="absolute inset-0 w-full h-full object-cover brightness-75" />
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
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-6">{t('labs_header', DICT)}</h2>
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
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-6">{t('job_heading', DICT)}</h2>
          <p className="text-center text-lg text-gray-600 mb-12 max-w-3xl mx-auto">{t('job_info', DICT)}</p>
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
