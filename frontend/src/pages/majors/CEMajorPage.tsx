import { type ReactNode } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import AdvantagesSlider from '../../components/AdvantagesSlider';
import SkillCardGrid from '../../components/SkillCardGrid';

const DICT = {
  uni_name: { my: 'နည်းပညာတက္ကသိုလ် (ရတနာပုံဆိုက်ဘာစီးတီး)', en: 'University of Technology (Yatanarpon Cyber City)' },
  major_Title: { my: 'ကွန်ပျူတာ အင်ဂျင်နီယာ', en: 'Computer Engineering' },
  major_Description: {
    my: 'နည်းပညာတက္ကသိုလ် (ရတနာပုံဆိုက်ဘာစီးတီး) ၏ ကွန်ပျူတာအင်ဂျင်နီယာဌာန (Department of Computer Engineering - CE) သည် ကွန်ပျူတာ hardware (ကွန်ပျူတာစနစ်များ၊ အင်တာနက်ကွန်ယက်များ) နှင့် software (Embedded Systems နှင့် AI/Robotics) နှစ်မျိုးစလုံးကို ပေါင်းစပ်လေ့လာသည့် အင်ဂျင်နီယာဘာသာရပ်တစ်ခု ဖြစ်ပါသည်။ ကွန်ပျူတာအင်ဂျင်နီယာ သည် ကွန်ပျူတာစက်ပစ္စည်းများ၊ ဆော့ဖ်ဝဲများ၊ အင်တာနက်ကွန်ယက်များ၊ စက်မှုလုပ်ငန်းများတွင် အသုံးပြုသော စနစ်များကို ဒီဇိုင်းရေးဆွဲခြင်း၊ ဖန်တီးခြင်း၊ စမ်းသပ်ခြင်းနှင့် ထိန်းသိမ်းခြင်းတို့ကို လေ့လာသည့် နယ်ပယ်ဖြစ်ပါသည်။ ကျွန်ုပ်တို့၏ ဘွဲ့ရရှိသူများသည် နည်းပညာပိုင်းဆိုင်ရာ ကျွမ်းကျင်မှုများနှင့် ပြဿနာဖြေရှင်းနိုင်သော စွမ်းရည်များကို ရရှိထားပြီး စက်မှုလုပ်ငန်း၊ သုတေသနနှင့် တီထွင်ဆန်းသစ်မှုတို့တွင် အောင်မြင်ရန် ပြင်ဆင်ထားပါသည်။',
    en: 'The Department of Computer Engineering (CE) at the University of Technology (Yatanarpon Cyber City) is a discipline that combines the study of both computer hardware (computer systems, internet networks) and software (Embedded Systems and AI/Robotics). Computer Engineering involves the design, creation, testing, and maintenance of systems used in computers, software, internet networks, and industrial applications. Our graduates are equipped with technical expertise and problem-solving skills to succeed in industry, research, and innovation.',
  },
  // en has no "motto" key in legacy translations, so English keeps the HTML default (with quotes).
  motto: { my: 'ထူးချွန်သော ကွန်ပျူတာအင်ဂျင်နီယာများဖြင့် ခေတ်သစ်ကမ္ဘာကို ဖန်တီးကြမည်။', en: '"Create the Modern World with the outstanding Computer Engineers"' },
  objectives_heading: { my: 'ကွန်ပျူတာအင်ဂျင်နီယာဌာန၏ ရည်ရွယ်ချက်နှင့် တာဝန်များမှာ', en: 'The objectives and responsibilities' },
  objectives: {
    my: 'ICT နယ်ပယ်တွင် ကျွမ်းကျင်ပြီး စွမ်းဆောင်ရည်ပြည့်ဝသည့် တီထွင်ဆန်းသစ်နိုင်သော အင်ဂျင်နီယာများ ဖော်ဆောင်ပေးရန်။ ခက်ခဲသည့် ပြဿနာများကို ဖြေရှင်းနိုင်သော သင်ယူမှု အဆက်မပြတ်ဆောင်ရွက်နိုင်သော လူ့စွမ်းအားများ ဖန်တီးပေးရန်။ စက်မှုလုပ်ငန်းနှင့် လူမှုအသိုင်းအဝိုင်း၏ လိုအပ်ချက်များ ဖြေရှင်းနိုင်ရန် ကွန်ပျူတာအင်ဂျင်နီယာနယ်ပယ်တွင် နည်းပညာသစ်များနှင့် ပစ္စည်းကိရိယာများ ပံ့ပိုးပေးရန်။ ICT ကို အသုံးချသည့် သင်ယူမှုပတ်ဝန်းကျင် တွင် အခွင့်အလမ်းများ ပေးရန်။ ထို့အပြင် တက်ရောက်လေ့လာမည့် ကျောင်းသား/သူများအား မိမိတို့ အထူးပြုသည့် ဘာသာရပ်များတွင် ကျွမ်းကျင်စေရန် နှင့် တီထွင်ဆန်းသစ်သော သိပ္ပံသုတေသနများ ဆောင်ရွက်ခြင်းတို့ကို လုပ်ဆောင်နိုင်ရန် လေ့ကျင့်သင်ကြားပေးမည် ဖြစ်ပါသည်။ ကွန်ပျူတာအင်ဂျင်နီယာ သင်တန်းသည် ကျောင်းသား/သူများကို နည်းပညာပိုင်းတွင် အခြေခံပညာမှ စ၍ သုတေသနနှင့် လက်တွေ့ကျကျ အဆင့်မြင့်ပညာရရှိစေရန် ရည်ရွယ်ထားပြီး အဓိကလေ့လာရမည့် အကြောင်းအရာများမှာ အောက်ပါအတိုင်းဖြစ်ပါသည်။',
    en: 'To produce innovative engineers who are highly skilled and capable in the field of ICT. To develop human resources that can continuously learn and solve complex problems. To support new technologies and tools in the field of computer engineering to meet the needs of industry and society. To provide opportunities in learning environments that utilize ICT. Additionally, students will be trained and taught to become proficient in their specialized subjects and to conduct innovative scientific research. The Computer Engineering (CE) program aims to provide students with knowledge starting from the fundamentals of technology to advanced levels involving research and practical applications. The main areas of study include the following:',
  },
  prog_dev: { my: 'ပရိုဂရမ်ရေးခြင်းနှင့် ဆော့ဖ်ဝဲဖွံ့ဖြိုးတိုးတက်မှု', en: 'Programming & Software Development' },
  pdev_1: { my: 'ပရိုဂရမ်းမင်းဘာသာရပ်များ (C, C++, Java, Python စသည်)', en: 'Programming Languages (C, C++, Java, Python စသည်)' },
  pdev_2: { my: 'ဆော့ဖ်ဝဲအင်ဂျင်နီယာနည်းပညာဒေတာဖွဲ့စည်းပုံများနှင့် အယ်လ်ဂေါရီသမ်များ', en: 'Data Structures & Algorithms' },
  pdev_3: { my: 'ဝဘ်ဆိုက်ဖွံ့ဖြိုးတိုးတက်မှု', en: 'Software Engineering' },
  pdev_4: { my: 'မိုဘိုင်းအက်ပ်လီကေးရှင်းဖန်တီးခြင်း', en: 'Web Development' },
  pdev_5: { my: 'ဆော့ဖ်ဝဲစမ်းသပ်ခြင်းနှင့် အရည်အသွေးအာမခံမှု', en: 'Mobile Application Development' },
  hw_architecture: { my: 'ကွန်ပျူတာဟာ့ဒ်ဝဲ နှင့် ဖွဲ့စည်းပုံဒီဇိုင်း', en: 'Computer Hardware & Architecture' },
  archit_1: { my: 'ဒီဂျစ်တယ်လောဂျစ်ဒီဇိုင်း', en: 'Digital Logic Design' },
  archit_2: { my: 'ကွန်ပျူတာဖွဲ့စည်းပုံ နှင့် ပုံစံ', en: 'Computer Organization & Architecture' },
  archit_3: { my: 'မိုက်ခရိုပရိုဆက်ဆာနှင့် မိုက်ခရိုကွန်ထရိုလာ စနစ်များ', en: 'Microprocessor & Microcontroller Systems' },
  archit_4: { my: 'အတွင်းပိုင်းဖန်တီးတပ်ဆင်ထားသော စနစ်ဒီဇိုင်း', en: 'Embedded Systems Design' },
  network_com: { my: 'အင်တာနက်ကွန်ယက် ဖွဲ့စည်းခြင်း နှင့် ဆက်သွယ်ရေး နည်းပညာ', en: 'Networking & Communication' },
  netcom_1: { my: 'ကွန်ပျူတာကွန်ယက်များ', en: 'Computer Networks' },
  netcom_2: { my: 'အင်တာနက်ကွန်ယက်စီမံခန့်ခွဲမှု', en: 'Network Administration' },
  netcom_3: { my: 'ကွန်ယက်လုံခြုံရေးနည်းပညာ', en: 'Network Security' },
  netcom_4: { my: 'အင်တာနက်နှင့် ဝဘ်နည်းပညာများ', en: 'Internet & Web Technologies' },
  sec_system: { my: 'လုံခြုံရေးနှင့် စနစ်ဆိုင်ရာနည်းပညာများ', en: 'Security & Systems' },
  secur_1: { my: 'အော်ပရေတာစနစ်များ', en: 'Operating Systems' },
  secur_2: { my: 'သတင်းအချက်အလက်လုံခြုံရေး', en: 'Information Security' },
  secur_3: { my: 'ကုဒ်ရေးနည်းပညာနှင့် ကွန်ယက်လုံခြုံရေး', en: 'Cryptography & Network Security' },
  secur_4: { my: 'စနစ်ပရိုဂရမ်းရေးခြင်း နည်းပညာ', en: 'System Programming' },
  adv_emTech: { my: 'အဆင့်မြင့်နည်းပညာများနှင့် တိုးတက်လျက်ရှိသောနည်းပညာများ', en: 'Advanced & Emerging Technologies' },
  advem_1: { my: 'AI အသိဉာဏ်နည်းပညာ', en: 'Artificial Intelligence' },
  advem_2: { my: 'စက်ကိရိယာသင်ယူလေ့လာမှု နည်းပညာ', en: 'Machine Learning' },
  advem_3: { my: 'Cloud တွက်ချက်ခြင်း နည်းပညာ', en: 'Cloud Computing' },
  advem_4: { my: 'အရာဝတ္ထုများဆက်သွယ်ရေး(IoT) နည်းပညာ', en: 'Internet of Things (IoT)' },
  advem_5: { my: 'တစ်ချိန်တည်းနှင့် တနေရာတည်းမဟုတ်သော ကွန်ပျူတာစနစ်အလုပ်လုပ်နည်းများ', en: 'Parallel & Distributed Computing' },
  advem_6: { my: 'ဒေတာတူးဖော်ခြင်း နည်းပညာ', en: 'Data Mining' },
  ict_tools: { my: 'သိပ္ပံနည်းပညာ၊ ဆက်သွယ်ရေးနှင့် ကိရိယာများ', en: 'ICT & Tools' },
  tool_1: { my: 'ကွန်ပျူတာအက်ပ်လီကေးရှင်းများ', en: 'Computer Applications' },
  tool_2: { my: 'ဒေတာဘေ့စ်စနစ်များ', en: 'Database Systems' },
  tool_3: { my: 'လူနှင့်ကွန်ပျူတာ အပြန်အလှန်သုံးစွဲမှု', en: 'Human-Computer Interaction' },
  tool_4: { my: 'သတင်းအချက်အလက် နှင့် ဆက်သွယ်ရေးနည်းပညာ ဆိုင်ရာ ကျင့်ဝတ်နှင့် ဥပဒေများ', en: 'ICT Ethics & Laws' },
  pj_research: { my: 'စီမံကိန်း နှင့် သုတေသနလုပ်ငန်းများ', en: 'Project & Research' },
  project_1: { my: 'သတင်းအချက်အလက်နည်းပညာစီမံကိန်းစီမံခန့်ခွဲမှု', en: 'ICT Project Management' },
  project_2: { my: 'သုတေသနနည်းလမ်းများ', en: 'Research Methodology' },
  project_3: { my: 'နောက်ဆုံးနှစ်ပရောဂျက် (ဘွဲ့ကြိုသုတေသနစာတမ်း)', en: 'Final Year Project (B.E Thesis)' },
  project_4: { my: 'စက်မှုလုပ်ငန်းဆိုင်ရာလေ့ကျင့်ခွင့် / လက်တွေ့အလုပ်သင်', en: 'Industrial Attachment / Internship' },
  project_5: { my: 'အဖွဲ့လိုက်ပူးပေါင်းလုပ်ဆောင်မှု နှင့် ဆက်သွယ်ပြောဆိုနိုင်မှုစွမ်းရည်', en: 'Teamwork & Communication Skills' },
  lab_heading: { my: 'သင်ယူလေ့လာနိုင်မည့် နေရာများ', en: 'Where You Can Learn' },
  lab_intro: {
    my: 'ကွန်ပျူတာအင်ဂျင်နီယာဌာနတွင် သီအိုရီနဲ့ လက်တွေ့ကျကျ လေ့လာမှုများမှတစ်ဆင့် နည်းပညာများကို ကျွမ်းကျင်စေရန်  စမ်းသပ်ခန်းများ (Laboratories) တည်ဆောက်ထားပါသည်။',
    en: 'In the Computer Engineering major, laboratories have been established to help students master technologies through both theoretical and practical learning',
  },
  tap: { my: 'ကျွမ်းကျင်မှုတစ်ခု၏ အသေးစိတ်ဖော်ပြချက်များကို ကြည့်ရန် နှိပ်ပါ။', en: 'Hover over or tap a skill to see a brief description' },
  dld_lab: { my: 'ဒစ်ဂျစ်တယ်ဒီဇိုင်း စမ်းသပ်ခန်း', en: 'Digital Logic Design Lab' },
  microp_lab: { my: 'မိုင်ခရိုပရိုဆက်ဆာ နှင့် မိုင်ခရိုကွန်ထရိုလာ စမ်းသပ်ခန်း', en: 'Microprocessor and Microcontroller Lab' },
  embed_lab: { my: 'စက်ပစ္စည်းထဲတွင် တပ်ဆင်ထည့်သွင်းထားသောစနစ် (Embedded System) များအား စမ်းသပ်ခန်း', en: 'Embedded Systems Lab' },
  coms_lab: { my: 'ဆက်သွယ်ရေးစနစ် စမ်းသပ်ခန်း', en: 'Communication Systems Lab' },
  control_lab: { my: 'ထိန်းချုပ်မှုစနစ် စမ်းသပ်ခန်း', en: 'Control Systems Lab' },
  semi_elec_lab: { my: 'လျှပ်ကူးပစ္စည်းများ နှင့် အီလက်ထရောနစ် စမ်းသပ်ခန်း', en: 'Semiconductors and Electronics Lab' },
  advantagesH: { my: 'ဘွဲ့ကြိုသင်တန်းပြီးနောက် သင်ယူရရှိမည့် အကျိုးကျေးဇူးများ', en: 'What You Will Learn After BE Course' },
  advan_intro: {
    my: 'ကျွန်ုပ်တို့၏ အင်ဂျင်နီယာဘွဲ့ သင်ရိုးညွှန်းတမ်းကို လက်တွေ့အသက်မွေးဝမ်းကျောင်းလောကတွင် အသုံးချနိုင်စေရန် အဓိကအားသာချက်များဖြင့် ပြုစုထားပါသည်။',
    en: 'Our Bachelor of Engineering curriculum is designed to prepare you for the real world with these key advantages.',
  },
  advan_1: { my: 'ဟာ့ဒ်ဝဲနှင့် ဆော့ဖ်ဝဲ ပေါင်းစပ် ထည့်သွင်းခြင်း', en: 'Hardware & Software Integration' },
  advan_2: { my: 'ကွန်ပျူတာစနစ်ဆိုင်ရာ အခြေခံသဘောတရားများ', en: 'Computer Systems Knowledge' },
  advan_3: { my: 'ကွန်ပျူတာကွန်ယက် ဆက်သွယ်မှုစနစ်များ နှင့် လုံခြုံရေးနည်းပညာ', en: 'Embedded & IoT Development' },
  advan_4: { my: 'ထည့်သွင်းတပ်ဆင်ထားသည့် စနစ်များနှင့် IoT ဖွံ့ဖြိုးတိုးတက်မှု', en: 'Programming & Circuit Design' },
  advan_5: { my: 'ပရိုဂရမ်ရေးဆွဲခြင်း နှင့် လျှပ်စစ်စက်ဝန်းဒီဇိုင်း', en: 'IoT Device Development' },
  advan_6: { my: 'IoT ကိရိယာများ ဖန်တီးတိုးတက်မှု', en: 'Programming & Circuit Design' },
  advan_7: { my: 'ဟာ့ဒ်ဝဲနှင့် ဆော့ဖ်ဝဲ ဆိုင်ရာ လုံခြုံရေးအသိပညာ', en: 'Security Awareness (Hardware & Firmware)' },
  advan_8: { my: 'အဆင့်မြင့် နည်းပညာများ', en: 'Advanced Technologies' },
  advan_9: { my: 'ပြဿနာဖြေရှင်းနိုင်သောစွမ်းရည် နှင့် ယုတ္တိကျသောတွေးခေါ်မှု', en: 'Problem Solving & Logical Thinking' },
  advan_10: { my: 'အင်ဂျင်နီယာနည်းပညာများ သုံး၍ ပြဿနာဖြေရှင်းနည်း', en: 'Engineering Problem-Solving' },
  job_header: { my: 'အလုပ်အကိုင် လမ်းကြောင်းများနှင့် အခွင့်အလမ်းများ', en: 'Career Paths & Job Opportunities' },
  job_info: {
    my: 'ကွန်ပျူတာအင်ဂျင်နီယာဘွဲ့ (B.E. Computer Engineering) ရရှိသူများသည် သတင်းအချက်အလက်နည်းပညာ (IT) နှင့် ဆက်သွယ်ရေးကုမ္ပဏီများ၊ ဟာ့ဒ်ဝဲထုတ်လုပ်ရေးကုမ္ပဏီများ၊ robot နှင့် အလိုအလျောက်လုပ်ငန်းများ၊ Embedded System ဖြင့် စတင်သည့်လုပ်ငန်းများ၊ အစိုးရ နည်းပညာဌာနများ၊ ဆက်သွယ်ရေးနယ်ပယ်ဆိုင်ရာ အဖွဲ့အစည်းများနှင့် အခြားဆိုင်ရာအဖွဲ့အစည်းများတွင် အလုပ်လုပ်ကိုင်နိုင်ပါသည်။',
    en: 'Graduates with a B.E. in Computer Engineering can work in IT and telecommunications companies, hardware manufacturing firms, robotics and automation companies, embedded systems startups, government technology departments, and other related organizations.',
  },
  job_1: { my: 'ကွန်ပျူတာပစ္စည်းနှင့် စက်ပစ္စည်း (hardware) အင်ဂျင်နီယာ', en: 'Hardware Engineer' },
  job_2: { my: 'Embedded System တီထွင်ဖန်တီးဖွံ့ဖြိုးရေး အင်ဂျင်နီယာ', en: 'Embedded Systems Developer' },
  job_3: { my: 'ကွန်ပျူတာကွန်ယက် ဖွဲ့စည်းမှုနှင့် စီမံခန့်ခွဲမှု အင်ဂျင်နီယာ', en: 'Network Engineer' },
  job_4: { my: 'အချက်အလက်စနစ် ဖန်တီးမှုနှင့် အစီအစဉ်ရေးဆွဲသူ', en: 'Systems Architect' },
  job_5: { my: 'အရာဝတ္ထုအင်တာနက် (IoT) အသုံးချဖန်တီး အင်ဂျင်နီယာ', en: 'IoT Solutions Engineer' },
  job_6: { my: 'ထိန်းချုပ်မှုစနစ် အင်ဂျင်နီယာ', en: 'Control Systems Engineer' },
  job_7: { my: 'ဖုန်းနှင့် အင်တာနက် ဆက်သွယ်ရေးစနစ် အင်ဂျင်နီယာ', en: 'Telecommunication Engineer' },
  job_8: { my: 'အလိုအလျောက် ထိန်းချုပ်မှုနှင့် စက်မှုစနစ် ဖန်တီးသူ', en: 'Automation Engineer' },
  job_9: { my: 'Robotics နှင့် စက်မှုစနစ် အင်ဂျင်နီယာ', en: 'Robotics Engineer' },
  job_10: { my: 'သုတေသနနှင့် နည်းပညာ ဖန်တီးမှု အင်ဂျင်နီယာ', en: 'Research and Development Engineer' },
};

interface TopicCard {
  iconBg: string;
  icon: ReactNode;
  titleKey: string;
  itemKeys: string[];
}

const TOPIC_CARDS: TopicCard[] = [
  {
    iconBg: 'bg-indigo-500',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
        <polyline points="7 9 10 12 7 15" /><line x1="11" y1="15" x2="15" y2="15" />
      </svg>
    ),
    titleKey: 'prog_dev',
    itemKeys: ['pdev_1', 'pdev_2', 'pdev_3', 'pdev_4', 'pdev_5'],
  },
  {
    iconBg: 'bg-green-500',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="4" y1="8" x2="20" y2="8" /><line x1="4" y1="16" x2="20" y2="16" />
        <line x1="8" y1="4" x2="8" y2="20" /><line x1="16" y1="4" x2="16" y2="20" />
        <rect x="9" y="9" width="6" height="6" rx="1" />
        <line x1="9" y1="12" x2="6" y2="12" /><line x1="15" y1="12" x2="18" y2="12" />
        <line x1="12" y1="9" x2="12" y2="6" /><line x1="12" y1="15" x2="12" y2="18" />
      </svg>
    ),
    titleKey: 'hw_architecture',
    itemKeys: ['archit_1', 'archit_2', 'archit_3', 'archit_4'],
  },
  {
    iconBg: 'bg-red-500',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 18 15.3 15.3 0 0 1-8 0 15.3 15.3 0 0 1 4-18z" />
        <circle cx="12" cy="5" r="1" /><circle cx="19" cy="14" r="1" />
      </svg>
    ),
    titleKey: 'network_com',
    itemKeys: ['netcom_1', 'netcom_2', 'netcom_3', 'netcom_4'],
  },
  {
    iconBg: 'bg-orange-500',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <rect x="10" y="9" width="4" height="6" rx="1" />
        <line x1="10" y1="11" x2="14" y2="11" /><line x1="10" y1="13" x2="14" y2="13" />
      </svg>
    ),
    titleKey: 'sec_system',
    itemKeys: ['secur_1', 'secur_2', 'secur_3', 'secur_4'],
  },
  {
    iconBg: 'bg-amber-500',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 20H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4" />
        <polyline points="14 4 20 10 14 16" /><line x1="20" y1="10" x2="4" y2="10" />
      </svg>
    ),
    titleKey: 'adv_emTech',
    itemKeys: ['advem_1', 'advem_2', 'advem_3', 'advem_4', 'advem_5', 'advem_6'],
  },
  {
    iconBg: 'bg-purple-500',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="12" rx="2" /><line x1="7" y1="21" x2="17" y2="21" />
        <line x1="12" y1="15" x2="12" y2="21" />
        <path d="M10 10l-6 6" /><path d="M14 10l6 6" /><path d="M10 14l-1.5 1.5" /><path d="M14 14l1.5 1.5" />
      </svg>
    ),
    titleKey: 'ict_tools',
    itemKeys: ['tool_1', 'tool_2', 'tool_3', 'tool_4'],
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
    titleKey: 'pj_research',
    itemKeys: ['project_1', 'project_2', 'project_3', 'project_4', 'project_5'],
  },
];

const SKILL_ICONS: Record<string, ReactNode> = {
  dld: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="2" y1="6" x2="6" y2="6" /><line x1="2" y1="10" x2="6" y2="10" /><line x1="2" y1="14" x2="6" y2="14" /><line x1="2" y1="18" x2="6" y2="18" />
      <path d="M6 4h2a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H6z" /><path d="M6 12h2a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H6z" />
      <line x1="10" y1="8" x2="14" y2="8" /><line x1="10" y1="16" x2="14" y2="16" />
      <path d="M14 5c2.5 0 4 3 4 7s-1.5 7-4 7" /><line x1="18" y1="12" x2="22" y2="12" />
    </svg>
  ),
  micro: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="7" y="7" width="10" height="10" rx="1" />
      <line x1="12" y1="7" x2="12" y2="3" /><line x1="12" y1="17" x2="12" y2="21" />
      <line x1="7" y1="12" x2="3" y2="12" /><line x1="17" y1="12" x2="21" y2="12" />
      <circle cx="12" cy="2" r="1" /><circle cx="12" cy="22" r="1" /><circle cx="2" cy="12" r="1" /><circle cx="22" cy="12" r="1" />
    </svg>
  ),
  sun: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z" />
      <path d="M12 4V2M12 22v-2M18.36 5.64l1.42-1.42M4.22 19.78l1.42-1.42M20 12h2M2 12H4m14.36 8.36l-1.42-1.42M5.64 5.64L4.22 4.22" />
      <rect x="9" y="9" width="6" height="6" rx="1" />
    </svg>
  ),
  wave: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="9" width="6" height="6" rx="1" />
      <line x1="5" y1="6" x2="5" y2="9" />
      <path d="M8 12h3l2-4 2 8 2-4h3" />
      <rect x="16" y="9" width="6" height="6" rx="1" />
      <line x1="19" y1="15" x2="19" y2="18" />
    </svg>
  ),
  gear: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="1" y1="12" x2="4" y2="12" />
      <circle cx="6" cy="12" r="2" />
      <rect x="9" y="9" width="5" height="6" rx="1" />
      <rect x="15" y="9" width="5" height="6" rx="1" />
      <line x1="20" y1="12" x2="23" y2="12" />
      <path d="M18 15v3a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-3" />
      <line x1="6" y1="14" x2="6" y2="16" />
    </svg>
  ),
  bolt: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  ),
};

const SKILLS: { iconBg: string; icon: ReactNode; titleKey: string; description: string }[] = [
  { iconBg: 'bg-blue-500', icon: SKILL_ICONS.dld, titleKey: 'dld_lab', description: 'Digital circuits နှင့် logic gates ကို ဒီဇိုင်းဆွဲခြင်း၊ စမ်းသပ်ခြင်းများ ပြုလုပ်ရန်။' },
  { iconBg: 'bg-green-500', icon: SKILL_ICONS.micro, titleKey: 'microp_lab', description: ' Microprocessor နှင့် microcontroller programming နှင့် စနစ်များကို လေ့လာရန်။' },
  { iconBg: 'bg-yellow-500', icon: SKILL_ICONS.sun, titleKey: 'embed_lab', description: 'Embedded system design နှင့် IoT စက်ပစ္စည်းများ ဖန်တီးခြင်း၊ စမ်းသပ်ရန်။' },
  { iconBg: 'bg-purple-500', icon: SKILL_ICONS.wave, titleKey: 'coms_lab', description: 'Telecommunication နှင့် data communication စနစ်များ လေ့လာရန်။' },
  { iconBg: 'bg-red-500', icon: SKILL_ICONS.gear, titleKey: 'control_lab', description: ' Automation နှင့် control theory ကို လေ့လာ၍ practical experiments ပြုလုပ်ရန်။' },
  { iconBg: 'bg-indigo-500', icon: SKILL_ICONS.bolt, titleKey: 'semi_elec_lab', description: 'Semiconductor device များ၊ electronic circuits နှင့် testing လုပ်ငန်းများ လက်တွေ့စမ်းသပ်ရန်။' },
];

const JOB_KEYS = ['job_1', 'job_2', 'job_3', 'job_4', 'job_5', 'job_6', 'job_7', 'job_8', 'job_9', 'job_10'];
const ADVAN_KEYS = ['advan_1', 'advan_2', 'advan_3', 'advan_4', 'advan_5', 'advan_6', 'advan_7', 'advan_8', 'advan_9', 'advan_10'];

export default function CEMajorPage() {
  const { t } = useLanguage();

  return (
    <>
      {/* Major intro card */}
      <div className="w-full max-w-7xl bg-white rounded-2xl shadow-xl overflow-hidden mx-auto mt-8">
        <div className="md:flex">
          <div className="md:shrink-0">
            <img id="CE" className="h-48 w-full object-cover md:h-full md:w-48" src="/Img/logo/CE.webp" alt="Major Image" />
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
          <img src="/Img/utycc_buildings/lab2.JPG" alt="Hero image of a bustling university campus" className="absolute inset-0 w-full h-full object-cover brightness-75" />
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
                {card.itemKeys.map(k => (
                  <li key={k} className="font-medium text-lg">{t(k, DICT)}</li>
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
    </>
  );
}
