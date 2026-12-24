import { ReactNode } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import AdvantagesSlider from '../../components/AdvantagesSlider';
import SkillCardGrid, { SkillItem } from '../../components/SkillCardGrid';

const DICT = {
  uni_name: { my: 'နည်းပညာတက္ကသိုလ် (ရတနာပုံဆိုက်ဘာစီးတီး)', en: 'University of Technology (Yatanarpon Cyber City)' },
  major_Title: { my: 'သတင်းအချက်အလက်သိပ္ပံ နှင့် နည်းပညာ', en: 'Information Science and Technology' },
  major_Description: {
    my: 'နည်းပညာတက္ကသိုလ် (ရတနာပုံဆိုက်ဘာစီးတီး) ၏ သတင်းအချက်အလက်သိပ္ပံနှင့် နည်းပညာဌာန (Department of Information Science and Technology - IST) သည် သတင်းအချက်အလက်စနစ်၊ ကွန်ပျူတာနည်းပညာနှင့် ဆက်သွယ်ရေးနည်းပညာများကို ပေါင်းစပ်လေ့လာသည့် အင်ဂျင်နီယာဘာသာရပ်ဖြစ်ပါသည်။',
    en: 'The Department of Information Science and Technology (IST) at the University of Technology (Yatanarpon Cyber City) is an engineering discipline that combines the study of information systems, computer technology, and communication technologies.',
  },
  motto: { my: '"ICT ဖြင့် ပိုမိုကောင်းမွန်သော ဘဝတစ်ခု တည်ဆောက်ရန်။"', en: '"To build a better society through ICT"' },
  objectives_heading: { my: 'သတင်းအချက်အလက်သိပ္ပံ နှင့် နည်းပညာဌာန၏ ရည်ရွယ်ချက်နှင့် တာဝန်များ', en: 'The objectives and responsibilities' },
  objectives: {
    my: 'ပေါ်ထွန်းလာသည့် အချက်အလက်နည်းပညာများနှင့် အသုံးပြုသူအသိုင်းအဝိုင်းဆိုင်ရာ ဆန်းသစ်တီထွင်နိုင်သော ကျောင်းသားများဖြစ်စေရန် သီအိုရီနှင့် လက်တွေ့ အရည်အသွေးအမြင့်ဆုံး ဖြင့် သင်တန်းပေးသင်ကြားရန်။ နည်းပညာအသစ်များကို ထိရောက်စွာ, အသုံးပြုခြင်းအားဖြင့် ကမ္ဘာပေါ်ရှိ အခက်အခဲပြဿနာများကို အမှန်တကယ်, ဖြေရှင်းနိုင်ရန် ပံ့ပိုးပေးရန်။ ICT ကို အသုံးချသည့် သင်ယူပတ်ဝန်းကျင် အခွင့်အလမ်းများကို ကျယ်ကျယ်ပြန့်ပြန့် ဖန်တီးပေးရန်။ နည်းပညာလောကတွင် လိုအပ်သော ပညာဉာဏ်နှင့်အတူ စွမ်းရည်ပြည့်ဝမှုများ၊ လက်တွေ့ကျွမ်းကျင်မှုများနှင့် ပေါ်ထွန်းလာသော အချက်အလက်နည်းပညာများ၏ အနာဂတ်ခေါင်းဆောင်များ ဖြစ်လာစေရန်။ စသည်တို့ ဖြစ်ပါသည်။ ထို့အပြင် တက်ရောက်လေ့လာမည့် ကျောင်းသား/သူများအား မိမိတို့ အထူးပြုသည့် ဘာသာရပ်များတွင် ကျွမ်းကျင်စေရန် နှင့် တီထွင်ဆန်းသစ်သော သိပ္ပံသုတေသနများ ဆောင်ရွက်ခြင်းတို့ကို လုပ်ဆောင်နိုင်ရန် လေ့ကျင့်သင်ကြားပေးမည် ဖြစ်ပါသည်။ IST ဘာသာရပ်သင်တန်းသည် ကျောင်းသား/သူများကို နည်းပညာပိုင်းတွင် အခြေခံပညာမှစ၍ သုတေသနနှင့် လက်တွေ့ကျကျ အဆင့်မြင့်ပညာရရှိစေရန် ရည်ရွယ်ထားပြီး အဓိကလေ့လာရမည့် အကြောင်းအရာများမှာ အောက်ပါအတိုင်းဖြစ်ပါသည်။',
    en: 'To deliver high-quality theoretical and practical training so that students can become innovative creators in emerging information technologies and user communities. To support the effective use of new technologies in order to genuinely solve the problems and challenges facing the world. To widely create learning environments and opportunities that utilize ICT. To enable students to become future leaders in information technology by equipping them with the necessary knowledge, competencies, practical skills, and emerging information technologies. Additionally, to train students to become proficient in their specialized subjects and to engage in innovative scientific research. The IST course aims to provide students with fundamental knowledge in technology, progressing to advanced research and practical expertise. The main topics to be studied are as follows:',
  },
  basic_tech: { my: 'အခြေခံ IT နည်းပညာများ', en: 'Basic IT Technologies' },
  tech_1: { my: 'ပရိုဂရမ်မင်းဘာသာရပ်များ (C, C++, Java, Python, …)', en: 'Programming Languages (C, C++, Java, Python, ...)' },
  tech_2: { my: 'ဒေတာဖွဲ့စည်းမှုများနှင့် အယ်လဂေါရစ်သမ်များ', en: 'Data Structures & Algorithms' },
  tech_3: { my: 'ကွန်ပျူတာအဖွဲ့အစည်းနှင့် ဖွဲ့စည်းပုံ', en: 'Computer Organization & Architecture' },
  tech_4: { my: 'စက်ပစ္စည်း စီမံခန့်ခွဲမှု စနစ်', en: 'Operating Systems' },
  data_db: { my: 'ဒေတာနှင့် ဒေတာဘေ့စ် စနစ်', en: 'Data and Database' },
  data_1: { my: 'ဒေတာဘေ့စ် စီမံခန့်ခွဲမှု စနစ်', en: 'Database Management Systems (DBMS)' },
  data_2: { my: 'ဒေတာမော်ဒယ်ရေးဆွဲခြင်း နှင့် SQL ကုဒ်များ', en: 'Data Modeling & SQLs' },
  data_3: { my: 'အကြီးစား ဒေတာ ယူဆချက်များ', en: 'Big Data Concepts' },
  data_4: { my: 'ဒေတာခွဲခြမ်းစိတ်ဖြာခြင်းနှင့် အမြင်ဖော်ပြခြင်း', en: 'Data Analytics & Visualization' },
  network_sec: { my: 'အင်တာနက်ကွန်ယက်ချိတ်ဆက်မှု နှင့် လုံခြုံရေး', en: 'Networking & Security' },
  netsec_1: { my: 'ကွန်ပျူတာကွန်ယက်များ', en: 'Computer Networks' },
  netsec_2: { my: 'အင်တာနက်ဆက်သွယ်ရေး စံနှုန်းစည်းမျဉ်းများ', en: 'Internet Protocols' },
  netsec_3: { my: 'ဆိုင်ဘာလုံခြုံရေး အခြေခံအသိပညာများ', en: 'Cybersecurity Fundamentals' },
  netsec_4: { my: 'ကွန်ယက် စီမံအုပ်ချုပ်ရေးနည်းပညာ', en: 'Network Administration' },
  software_dev: { my: 'ဆော့ဖ်ဝဲ ဖန်တီးထုတ်လုပ်ခြင်း', en: 'Software Development' },
  softdev_1: { my: 'ဆော့ဖ်ဝဲအင်ဂျင်နီယာ နှင့် နည်းဗျူဟာများ', en: 'Software Engineering & Methodologies' },
  softdev_2: { my: 'ဝဘ်ဆိုက် ဖန်တီးတိုးတက်မှု (Frontend & Backend) နည်းပညာ', en: 'Web Development(Frontend & Backend)' },
  softdev_3: { my: 'မိုဘိုင်း အက်ပလီကေးရှင်း ဖန်တီးထုတ်လုပ်မှု', en: 'Mobile Application Development' },
  softdev_4: { my: 'ဆော့ဖ်ဝဲ စမ်းသပ်မှုနှင့် ဖန်တီးတိုးတက်မှု', en: 'Software Testing & Development' },
  emerge_tech: { my: 'ပေါ်ထွက်လာသော နည်းပညာအသစ်များ', en: 'Emerging Technologies' },
  emtech_1: { my: 'AI နည်းပညာ နှင့် အချက်အလက်မှ သင်ယူတတ်စေသည့် စက်နည်းပညာ', en: 'Artificial Intelligence (AI) & Machine Learning (ML)' },
  emtech_2: { my: 'Cloud တွက်ချက်ခြင်း နည်းပညာ', en: 'Cloud Computing' },
  emtech_3: { my: 'အရာဝတ္ထုများ အင်တာနက်ချိတ်ဆက်မှု (IoT)', en: 'Internet of Things (IoT)' },
  emtech_4: { my: 'ဆော့ဖ်ဝဲ စမ်းသပ်မှုနည်းပညာ နှင့် ဖန်တီးတိုးတက်မှု', en: 'Software Testing & Development' },
  pro_ethic: { my: 'အသက်မွေးဝမ်းကျောင်း နှင့် ကျင့်ဝတ်ဆိုင်ရာ ကျင့်ဝတ်များ', en: 'Professional & Ethical Practices' },
  ethic_1: { my: 'ICT ဥပဒေများ နှင့် ကျင့်ဝတ်စည်းကမ်းများ', en: 'ICT Laws & Ethics' },
  ethic_2: { my: 'ဉာဏ်ပညာပိုင်ဆိုင်ခွင့် မူပိုင်ခွင့်များ', en: 'Intellectual Property Rights' },
  ethic_3: { my: 'ရေရှည်နည်းပညာအသုံးပြုမှု', en: 'Sustainable Technology Use' },
  pj_skills: { my: 'စီမံချက်နှင့် သုတေသန ကျွမ်းကျင်မှုများ', en: 'Project & Research Skills' },
  skill_1: { my: 'ICT စီမံချက် စီမံခန့်ခွဲမှု', en: 'ICT Project Management' },
  skill_2: { my: 'သုတေသန နည်းဗျူဟာများ နှင့် နည်းလမ်းများ', en: 'Research Methodology' },
  skill_3: { my: 'နောက်ဆုံးနှစ်ပရောဂျက် (ဘွဲ့ကြိုသုတေသနစာတမ်း)', en: 'Final Year Project (Capstone Project)' },
  skill_4: { my: 'အဖွဲ့လိုက်ပူးပေါင်းလုပ်ဆောင်မှု နှင့် ဆက်သွယ်ပြောဆိုနိုင်မှုစွမ်းရည်', en: 'Teamwork & Communication Skills' },
  lab_heading: { my: 'သင်ယူလေ့လာနိုင်မည့် နေရာများ', en: 'Where You Can Learn' },
  lab_intro: {
    my: 'သတင်းအချက်အလက်သိပ္ပံ နှင့် နည်းပညာမေဂျာတွင် သီအိုရီနဲ့ လက်တွေ့ကျကျ လေ့လာမှုများမှတစ်ဆင့် နည်းပညာများကို ကျွမ်းကျင်စေရန် စမ်းသပ်ခန်းများ (Laboratories) တည်ဆောက်ထားပါသည်။',
    en: 'In the Information Science and Technology major, laboratories have been established to help students master technologies through both theoretical and practical learning',
  },
  tap: { my: 'ကျွမ်းကျင်မှုတစ်ခု၏ အသေးစိတ်ဖော်ပြချက်များကို ကြည့်ရန် နှိပ်ပါ။', en: 'Hover over or tap a skill to see a brief description' },
  prog_lab: { my: 'ပရိုဂရမ်ရေးဆွဲခြင်း နှင့် ဆော့ဖ်ဝဲ ဖန်တီးတိုးတက်မှု စမ်းသပ်ခန်း', en: 'Programming & Software Development Lab' },
  data_lab: { my: 'ဒေတာဘေ့စ် စီမံခန့်ခွဲမှု နှင့် ဒေတာခွဲခြမ်းစိတ်ဖြာခြင်း စမ်းသပ်ခန်း', en: 'Database & Data Analytics Lab' },
  netsec_lab: { my: 'ကွန်ယက် စီမံခန့်ခွဲမှု နှင့် လုံခြုံရေး စမ်းသပ်ခန်း', en: 'Networking & Security Lab' },
  webdev_lab: { my: 'ဝဘ်ဆိုက် ဖန်တီးတိုးတက်မှုနှင့် မိုဘိုင်း အက်ပလီကေးရှင်း ဖန်တီးခြင်း စမ်းသပ်ခန်း', en: 'Web & Mobile Development Lab' },
  ai_lab: { my: 'AI နှင့် စက်နည်းပညာ စမ်းသပ်ခန်း', en: 'AI & Machine Learning Lab' },
  cloudIoT_lab: { my: 'Cloud တွက်ချက်ခြင်း နှင့် အရာဝတ္ထုအင်တာနက် (IoT) စမ်းသပ်ခန်း', en: 'Cloud Computing & IoT Lab' },
  advantagesH: { my: 'ဘွဲ့ကြိုသင်တန်းပြီးနောက် သင်ယူရရှိမည့် အကျိုးကျေးဇူးများ', en: 'What You Will Learn After B.E. Course' },
  advan_intro: {
    my: 'ကျွန်ုပ်တို့၏ အင်ဂျင်နီယာဘွဲ့ သင်ရိုးညွှန်းတမ်းကို လက်တွေ့အသက်မွေးဝမ်းကျောင်းလောကတွင် အသုံးချနိုင်စေရန် အဓိကအားသာချက်များဖြင့် ပြုစုထားပါသည်။',
    en: 'Our Bachelor of Engineering curriculum is designed to prepare you for the real world with these key advantages.',
  },
  advan_1: { my: 'သတင်းအချက်အလက် နှင့် ဆက်သွယ်ရေးနည်းပညာ အခြေခံ နှင့် အဆင့်မြင့်ကျွမ်းကျင်မှုများ', en: 'Fundamental and Advanced ICT Skills' },
  advan_2: { my: 'ဒေတာဆိုင်ရာ နည်းပညာများ', en: 'Data-related Technologies' },
  advan_3: { my: 'ပေါ်ထွက်လာသည့် နည်းပညာအသစ်များ', en: 'Emerging Technologies' },
  advan_4: { my: 'ကွန်ပျူတာနှင့် ဆိုက်ဘာလုံခြုံရေး အသိပညာ', en: 'Cybersecurity Awareness' },
  advan_5: { my: 'ပရောဂျက်စီမံခန့်ခွဲမှု နှင့် အဖွဲ့လိုက်ပူးပေါင်းဆောင်ရွက်မှု စွမ်းရည်', en: 'Project Management & Teamwork' },
  advan_6: { my: 'သတင်းအချက်အလက်နည်းပညာဖြင့် ပြဿနာဖြေရှင်းနိုင်သော စွမ်းရည်', en: 'Problem-Solving with ICT' },
  advan_7: { my: 'ယုတ္တိကျသောအတွေးအခေါ် တိကျသေချာမှုနှင့် ခွဲခြမ်းစိတ်ဖြာနိုင်သော စွမ်းရည်', en: 'Logical & Analytical Thinking' },
  advan_8: { my: 'အခြေအနေအခက်အခဲများ ဖြေရှင်းနိုင်သော စွမ်းရည်', en: 'Problem-Solving Skills' },
  advan_9: { my: 'ပရိုဂရမ်ကုဒ်ရေးဆွဲခြင်း နှင့် စနစ်ဖွဲ့စည်းခြင်း ဒီဇိုင်းနည်းပညာ', en: 'Coding & System Design' },
  advan_10: { my: 'သုတေသနကျွမ်းကျင်မှု နှင့် တီထွင်ဖန်တီးနိုင်သော စွမ်းရည်', en: 'Research & Innovation Skills' },
  job_header: { my: 'အလုပ်အကိုင် လမ်းကြောင်းများနှင့် အခွင့်အလမ်းများ', en: 'Career Paths & Job Opportunities' },
  job_info: {
    my: 'အချက်အလက် သိပ္ပံနှင့် နည်းပညာဘွဲ့ (B.E. Information Science and TEchnology) ရရှိသူများသည် IT ကုမ္ပဏီများ၊ ဘဏ်နှင့် ငွေကြေးအဖွဲ့အစည်းများ၊ ဆက်သွယ်ရေးလုပ်ငန်းများ၊ ဆော့ဖ်ဝဲလုပ်ငန်းများ၊ အီလက်ထရောနစ် ကုန်သွယ်လုပ်ငန်းများ၊ စတင်တည်ထောင်သည့် စီးပွားရေးလုပ်ငန်းအသစ်များ၊ အစိုးရ ဒစ်ဂျစ်တယ် ပရောဂျက်များ စသဖြင့် အောက်ပါ အလုပ်ရာထူးများတွင် အလုပ်လုပ်နိုင်ပါသည်။',
    en: 'Graduates with a B.E. in Information Science and Technology can work in IT companies, banking and financial institutions, telecom, software houses, e-commerce companies, startups, government digital projects, and so on, as the following job positions:',
  },
  job_1: { my: 'ဆော့ဖ်ဝဲ အင်ဂျင်နီယာ', en: 'Software Developer / Engineer' },
  job_2: { my: 'ဒေတာ သုတေသနပညာရှင်', en: 'Data Analyst / Data Scientist' },
  job_3: { my: 'ဒေတာစနစ် စီမံခန့်ခွဲသူ', en: 'Database Administrator' },
  job_4: { my: 'ကွန်ယက် စီမံခန့်ခွဲသူ', en: 'Network Administrator' },
  job_5: { my: 'ဆိုင်ဘာလုံခြုံရေး ပညာရှင်', en: 'Cybersecurity Specialist' },
  job_6: { my: 'ဝဘ်/မိုဘိုင်း အက်ပလီကေးရှင်း အင်ဂျင်နီယာ', en: 'Web & Mobile Application Developer' },
  job_7: { my: 'Cloud စီမံဖြေရှင်းခြင်း ပညာရှင်', en: 'Cloud Solutions Architect' },
  job_8: { my: 'IT စီမံကိန်း မန်နေဂျာ', en: 'IT Project Manager' },
  job_9: { my: 'AI / စက်ပစ္စည်း သင်ယူမှု အင်ဂျင်နီယာ', en: 'AI/Machine Learning Engineer' },
  job_10: { my: 'စီးပွားရေး အချက်အလက် သုံးသပ်သူ', en: 'Business Intelligence Analyst' },
};

interface TopicCard {
  iconBg: string;
  icon: ReactNode;
  titleKey: string;
  items: { key?: string; text?: string }[];
}

const TOPIC_CARDS: TopicCard[] = [
  {
    iconBg: 'bg-indigo-500',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="6" r="2" /><circle cx="12" cy="18" r="2" /><circle cx="6" cy="12" r="2" /><circle cx="18" cy="12" r="2" />
        <path d="M12 8v8" /><path d="M8 12h8" />
      </svg>
    ),
    titleKey: 'basic_tech',
    items: [{ key: 'tech_1' }, { key: 'tech_2' }, { key: 'tech_3' }, { key: 'tech_4' }],
  },
  {
    iconBg: 'bg-green-500',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10a3 3 0 003 3h10a3 3 0 003-3V7a3 3 0 00-3-3H7a3 3 0 00-3 3z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v4m0 4v4m0 4v4" />
        <ellipse cx="12" cy="7" rx="8" ry="3" />
        <ellipse cx="12" cy="17" rx="8" ry="3" />
        <path d="M4 7c0-1.657 3.582-3 8-3s8 1.343 8 3" />
      </svg>
    ),
    titleKey: 'data_db',
    items: [{ key: 'data_1' }, { key: 'data_2' }, { key: 'data_3' }, { key: 'data_4' }],
  },
  {
    iconBg: 'bg-red-500',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <circle cx="12" cy="12" r="1.5" /><circle cx="9" cy="9" r="1.5" /><circle cx="15" cy="9" r="1.5" />
        <path d="M12 13.5v-1.5" /><path d="M10.2 9.8l1.6 1.4" /><path d="M13.8 9.8l-1.6 1.4" />
      </svg>
    ),
    titleKey: 'network_sec',
    items: [{ key: 'netsec_1' }, { key: 'netsec_2' }, { key: 'netsec_3' }, { key: 'netsec_4' }],
  },
  {
    iconBg: 'bg-orange-500',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 8l-4 4 4 4" /><path d="M17 8l4 4-4 4" /><path d="M14 4l-4 16" />
      </svg>
    ),
    titleKey: 'software_dev',
    items: [{ key: 'softdev_1' }, { key: 'softdev_2' }, { key: 'softdev_3' }, { key: 'softdev_4' }],
  },
  {
    iconBg: 'bg-amber-500',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="2" /><circle cx="12" cy="3" r="1" />
        <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(45 12 12)" />
        <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-45 12 12)" />
      </svg>
    ),
    titleKey: 'emerge_tech',
    items: [{ key: 'emtech_1' }, { key: 'emtech_2' }, { key: 'emtech_3' }, { key: 'emtech_4' }],
  },
  {
    iconBg: 'bg-yellow-500',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" />
      </svg>
    ),
    titleKey: 'pro_ethic',
    items: [{ key: 'ethic_1' }, { key: 'ethic_2' }, { key: 'ethic_3' }],
  },
  {
    iconBg: 'bg-emerald-500',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" /><line x1="8" y1="13" x2="12" y2="13" /><line x1="8" y1="17" x2="16" y2="17" />
        <circle cx="15.5" cy="14.5" r="3.5" /><line x1="18" y1="17" x2="20" y2="19" />
      </svg>
    ),
    titleKey: 'pj_skills',
    items: [{ key: 'skill_1' }, { key: 'skill_2' }, { key: 'skill_3' }, { key: 'skill_4' }],
  },
];

const SKILL_ICONS: Record<string, ReactNode> = {
  code: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 8l-4 4 4 4" /><path d="M17 8l4 4-4 4" /><path d="M14 4l-4 16" />
    </svg>
  ),
  db: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10a3 3 0 003 3h10a3 3 0 003-3V7a3 3 0 00-3-3H7a3 3 0 00-3 3z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v4m0 4v4m0 4v4" />
      <ellipse cx="12" cy="7" rx="8" ry="3" /><ellipse cx="12" cy="17" rx="8" ry="3" />
      <path d="M4 7c0-1.657 3.582-3 8-3s8 1.343 8 3" />
    </svg>
  ),
  shield: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <circle cx="12" cy="12" r="1.5" /><circle cx="9" cy="9" r="1.5" /><circle cx="15" cy="9" r="1.5" />
      <path d="M12 13.5v-1.5" /><path d="M10.2 9.8l1.6 1.4" /><path d="M13.8 9.8l-1.6 1.4" />
    </svg>
  ),
  phone: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="7" y="2" width="10" height="20" rx="2" ry="2" />
      <line x1="11" y1="5" x2="13" y2="5" />
      <circle cx="12" cy="13" r="4" />
      <line x1="8" y1="13" x2="16" y2="13" />
      <path d="M12 9a6.7 6.7 0 0 0-4 1.22m8 5.56A6.7 6.7 0 0 0 12 17" />
    </svg>
  ),
  brain: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19.5 15.5c-1.5 2.5-4 4.5-7.5 4.5s-6-2-7.5-4.5c-1.5-2.5-1.5-5.5 0-8C6 5 8.5 3 12 3s6 2 7.5 4.5" />
      <circle cx="12" cy="12" r="2" />
      <path d="M12 8v1M12 15v1M14.5 9.5l.7-.7M8.8 15.2l-.7.7M16 12h-1M9 12H8m6.5 2.5l-.7-.7M9.2 8.8l.7.7" />
    </svg>
  ),
  cloud: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 7.5A4.5 4.5 0 0 0 12 2a4.5 4.5 0 0 0-6 3A3.5 3.5 0 0 0 6 12h12a3 3 0 0 0 0-6h-1" />
      <rect x="7" y="13" width="10" height="4" rx="1" />
      <circle cx="8" cy="21" r="1" /><circle cx="12" cy="21" r="1" /><circle cx="16" cy="21" r="1" />
      <line x1="12" y1="13" x2="12" y2="9" /><line x1="12" y1="17" x2="12" y2="20" />
    </svg>
  ),
};

const SKILLS: SkillItem[] = [
  { iconBg: 'bg-blue-500', icon: SKILL_ICONS.code, titleKey: 'prog_lab', title: '', description: 'Programming သင်ခန်းစာများ၊ Software Engineering Project များ၊ Algorithm လေ့ကျင့်ရန်။' },
  { iconBg: 'bg-green-500', icon: SKILL_ICONS.db, titleKey: 'data_lab', title: '', description: 'Database Design, SQL လေ့ကျင့်ခန်းများ၊ Data Analytics နှင့် Big Data စမ်းသပ်ရန်။' },
  { iconBg: 'bg-yellow-500', icon: SKILL_ICONS.shield, titleKey: 'netsec_lab', title: '', description: 'Network Configuration, Simulation နှင့် Cybersecurity လေ့ကျင့်ရန်။' },
  { iconBg: 'bg-purple-500', icon: SKILL_ICONS.phone, titleKey: 'webdev_lab', title: '', description: 'Web Application နှင့် Mobile App တည်ဆောက်ရန်၊ စမ်းသပ်ရန်။' },
  { iconBg: 'bg-red-500', icon: SKILL_ICONS.brain, titleKey: 'ai_lab', title: '', description: 'Artificial Intelligence, Machine Learning Model Training နှင့် Data-driven Project များ ပြုလုပ်ရန်။' },
  { iconBg: 'bg-indigo-500', icon: SKILL_ICONS.cloud, titleKey: 'cloudIoT_lab', title: '', description: 'Cloud-based Application Deployment နှင့် Internet of Things (IoT) Device တွေ အပြန်အလှန်ချိတ်ဆက်သုံးစွဲရန်။' },
];

const JOB_KEYS = ['job_1', 'job_2', 'job_3', 'job_4', 'job_5', 'job_6', 'job_7', 'job_8', 'job_9', 'job_10'];
const ADVAN_KEYS = ['advan_1', 'advan_2', 'advan_3', 'advan_4', 'advan_5', 'advan_6', 'advan_7', 'advan_8', 'advan_9', 'advan_10'];

export default function ISTMajorPage() {
  const { t } = useLanguage();

  return (
    <div className="bg-gray-100">
      {/* Major intro card */}
      <div className="w-full max-w-7xl bg-white rounded-2xl shadow-xl overflow-hidden mx-auto mt-8">
        <div className="md:flex">
          <div className="md:shrink-0">
            <img id="IST" className="h-48 w-full object-cover md:h-full md:w-48" src="/Img/logo/IST.webp" alt="Major Image" />
          </div>
          <div className="p-8">
            <div className="uppercase tracking-wide text-sm text-indigo-500 font-semibold">{t('uni_name', DICT)}</div>
            <a id="major-title" href="#" className="block mt-1 text-lg leading-tight font-medium text-black hover:underline">
              {t('major_Title', DICT)}
            </a>
            <p id="major-description" className="mt-2 text-slate-500">{t('major_Description', DICT)}</p>
          </div>
        </div>
      </div>

      {/* Hero / Motto */}
      <header className="mb-12 rounded-3xl overflow-hidden shadow-2xl py-4">
        <div className="relative h-96">
          <img src="/Img/utycc_buildings/Lab1.JPG" alt="Hero image of a bustling university campus" className="absolute inset-0 w-full h-full object-cover brightness-75" />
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

      {/* Objectives */}
      <div className="container mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-6">{t('objectives_heading', DICT)}</h2>
        <p className="text-center text-lg text-gray-600 mb-12 max-w-3xl px-2 mx-auto">{t('objectives', DICT)}</p>

        <div id="majorsGrid" className="grid gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 py-4">
          {TOPIC_CARDS.map(card => (
            <div key={card.titleKey} className="bg-white rounded-xl shadow-lg p-6 flex flex-col items-center text-center transition-transform duration-300 hover:scale-105 hover:shadow-2xl">
              <div className={`${card.iconBg} text-white rounded-full p-3 mb-4`}>{card.icon}</div>
              <h3 className="text-xl font-bold mb-2">{t(card.titleKey, DICT)}</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-700">
                {card.items.map((item, i) => (
                  <li key={i} className="font-medium text-lg">
                    {item.key ? t(item.key, DICT) : item.text}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>

      {/* Where You Can Learn */}
      <div className="container mx-auto mt-16 p-12">
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-6">{t('lab_heading', DICT)}</h2>
        <p className="text-center text-lg text-gray-600 mb-12 max-w-3xl mx-auto">{t('lab_intro', DICT)}</p>

        <SkillCardGrid
          tapText={t('tap', DICT)}
          skills={SKILLS.map(s => ({ iconBg: s.iconBg, icon: s.icon, title: t(s.titleKey, DICT), description: s.description }))}
        />

        {/* What You Will Learn */}
        <div className="container mx-auto mt-16 p-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-6">{t('advantagesH', DICT)}</h2>
          <p className="text-center text-lg text-gray-600 mb-12 max-w-3xl mx-auto">{t('advan_intro', DICT)}</p>
          <AdvantagesSlider slides={ADVAN_KEYS.map(k => ({ title: t(k, DICT) }))} />
        </div>

        {/* Job opportunities */}
        <div className="container mx-auto job-opportunities-section p-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-6">{t('job_header', DICT)}</h2>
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
    </div>
  );
}
