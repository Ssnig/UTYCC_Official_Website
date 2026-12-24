import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

interface TeamMember {
  id: string;
  name: string;
  detailName?: string;
  role: string;
  year: string;
  email: string;
  img: string;
  alt: string;
  smallRole?: boolean;
  xsRole?: boolean;
}

interface RoleGroup {
  label: string;
  members: TeamMember[];
}

const DICT = {
  about_heading: { my: 'ဤဝဘ်ဆိုက်အကြောင်း', en: 'About This Website' },
  team_heading: { my: 'ဖန်တီးသူအဖွဲ့နှင့် တွေ့ဆုံပါ', en: 'Meet The Development Team' },
  journey_heading: { my: 'ခရီးစဉ်', en: 'The Journey' },
  journey_subtitle: {
    my: 'ကျွန်ုပ်တို့၏ ပူးပေါင်းဆောင်ရွက်မှုနှင့် ယနေ့မြင်တွေ့ရသော ပလက်ဖောင်းကို ပုံဖော်ပေးခဲ့သည့် မှတ်တိုင်များ။',
    en: 'Milestones that shaped our collaboration and the platform you see today.',
  },
  voices_heading: { my: 'အဖွဲ့သားများ၏ အသံ', en: 'Team Voices' },
  voices_subtitle: {
    my: 'ဤပရောဂျက်သည် နောက်ကွယ်မှ ကျောင်းသားများအတွက် မည်သို့အဓိပ္ပာယ်ရှိခဲ့သနည်း။',
    en: 'What this project meant to the students behind it.',
  },
  play_game: { my: 'Dev Team ဂိမ်းကစားရန်', en: 'Play Dev Team Game' },
  back_home: { my: 'UTYCC သို့ ပြန်သွားရန်', en: 'Back to UTYCC' },
};

const ROLE_GROUPS: RoleGroup[] = [
  {
    label: 'Leadership',
    members: [
      {
        id: 'kyaw-san-htun',
        name: 'Kyaw San Htun',
        role: 'Team Leader / Frontend Developer',
        year: '3rd Year',
        email: 'kyawsanh402@gmail.com',
        img: '/Img/dev/ksh.jpg',
        alt: 'Kyaw San Htun',
        smallRole: true,
        xsRole: true,
      },
    ],
  },
  {
    label: 'Frontend Developers',
    members: [
      {
        id: 'member-2',
        name: 'Htet Oo Wai',
        role: 'Frontend Developer',
        year: '3rd Year',
        email: 'mghtetoowai@gmail.com',
        img: '/Img/dev/HOW.jpg',
        alt: 'Htet Oo Wai',
      },
      {
        id: 'member-3',
        name: 'Zin Min Htike',
        role: 'Frontend Developer',
        year: '3rd Year',
        email: 'zh14871@gmail.com',
        img: '/Img/dev/ZMH.jpg',
        alt: 'Zin Min Htike',
      },
    ],
  },
  {
    label: 'Full Stack Developers',
    members: [
      {
        id: 'member-4',
        name: 'Linn Latt Htut Aung',
        detailName: 'Lin Latt Htut Aung',
        role: 'Full Stack Developer',
        year: '3rd Year',
        email: 'penguin6705@gmail.com',
        img: '/Img/dev/llha.jpg',
        alt: 'Linn Latt Htut Aung',
      },
      {
        id: 'member-5',
        name: 'Aung Myat Htun',
        role: 'Full Stack Developer',
        year: '3rd Year',
        email: 'aungmyatt080@gmail.com',
        img: '/Img/dev/amh.jpg',
        alt: 'Aung Myat Htun',
      },
    ],
  },
  {
    label: 'Backend Developers',
    members: [
      {
        id: 'member-6',
        name: 'Myat Min Htet',
        role: 'Backend Developer',
        year: '3rd Year',
        email: 'myatminhtet459800@gmail.com',
        img: '/Img/dev/mmh.jpg',
        alt: 'Myat Min Htet',
      },
      {
        id: 'member-7',
        name: 'Naing Linn Htun',
        role: 'Backend Developer',
        year: '3rd Year',
        email: 'nainglintun50211@gmail.com',
        img: '/Img/dev/nlh2.jpg',
        alt: 'Naing Linn Htun',
      },
    ],
  },
  {
    label: 'Content & QA Assistants',
    members: [
      {
        id: 'member-8',
        name: 'Ya Min Shwe Sin',
        role: 'Content & QA Assistant',
        year: '3rd Year',
        email: 'ymin34305@gmail.com',
        img: '/Img/dev/YMSC.jpg',
        alt: 'Ya Min Shwe Sin',
        smallRole: true,
      },
      {
        id: 'member-9',
        name: 'Soe Sandar Win',
        role: 'Content & QA Assistant',
        year: '3rd Year',
        email: 'soesandarwin992@gmail.com',
        img: '/Img/dev/SSW.jpg',
        alt: 'Soe Sandar Win',
        smallRole: true,
      },
      {
        id: 'member-10',
        name: 'Eaindray Htet Htet',
        role: 'Content & QA Assistant',
        year: '3rd Year',
        email: 'eaindrayhtet245@gmail.com',
        img: '/Img/dev/EHH.jpg',
        alt: 'Eaindray Htet Htet',
        smallRole: true,
      },
    ],
  },
  {
    label: 'Data Researchers',
    members: [
      {
        id: 'member-11',
        name: 'La Wun Thu',
        role: 'Data Researcher',
        year: '3rd Year',
        email: 'lawinthulwt222@gmail.com',
        img: '/Img/dev/LWT.jpg',
        alt: 'La Wun Thu',
      },
      {
        id: 'member-12',
        name: 'Khin Pyae Sone Thant',
        role: 'Data Researcher',
        year: '3rd Year',
        email: 'khinpyaesonethant.apple@gmail.com',
        img: '/Img/dev/KPST.jpg',
        alt: 'Khin Pyae Sone Thant',
      },
    ],
  },
  {
    label: 'Support & Presentation',
    members: [
      {
        id: 'member-13',
        name: 'Bhone Htet Aung',
        role: 'Presenter / Communications Lead',
        year: '3rd Year',
        email: 'imbhonehtetaung@gmail.com',
        img: '/Img/dev/bha.jpg',
        alt: 'Bhone Htet Aung',
        xsRole: true,
      },
      {
        id: 'member-14',
        name: 'Bo Bo Min Han',
        role: 'Information Coordinator',
        year: '3rd Year',
        email: 'phonemyatthaway2003@gmail.com',
        img: '/Img/dev/bbmh.jpg',
        alt: 'Bo Bo Min Han',
      },
    ],
  },
  {
    label: 'Quality Testers & Contributors',
    members: [
      {
        id: 'member-15',
        name: 'May Pwint Thu',
        role: 'Quality Tester / Content Assistant',
        year: '3rd Year',
        email: 'maypwintthu12@gmail.com',
        img: '/Img/dev/mpt.jpg',
        alt: 'May Pwint Thu',
        smallRole: true,
      },
      {
        id: 'member-16',
        name: 'Kyaw Zin Hein',
        role: 'Quality Tester / Content Assistant',
        year: '3rd Year',
        email: 'kyawzinhein71004@gmail.com',
        img: '/Img/dev/kzh.jpg',
        alt: 'Kyaw Zin Hein',
        smallRole: true,
      },
    ],
  },
];

const JOURNEY_ITEMS = [
  {
    date: 'August 1, 2025',
    title: 'Team Formation',
    text: 'Third-year students elected our leader, defined roles, and committed to build UTYCC’s student registration experience.',
  },
  {
    date: 'August 10, 2025',
    title: 'Requirements Sprint',
    text: 'Coordinated with the Student Affairs Office to gather forms, document workflows, and align on compliance needs.',
  },
  {
    date: 'August 24, 2025',
    title: 'Prototype & Testing',
    text: 'Built the first interactive prototype, iterated on feedback, and ran end-to-end tests with real student scenarios.',
  },
  {
    date: 'September 12, 2025',
    title: 'Registrar Presentation',
    text: 'Delivered the live demo to UTYCC leadership, highlighting the student experience and our collaborative process.',
  },
];

const VOICES = [
  {
    quote: '“We wanted every admitted student to feel confident on day one. That meant building a journey that anticipates questions before they appear.”',
    author: 'Kyaw San Htun,',
    role: 'Frontend Developer & Team Leader',
  },
  {
    quote: '“Collaboration was our superpower—we paired designers with developers daily so decisions happened in real time, not in backlog meetings.”',
    author: 'Lin Latt Htut Aung,',
    role: 'Full Stack Developer',
  },
  {
    quote: '“Shipping in forty-three days only worked because everyone owned quality. Testers sat with engineers, and we celebrated every bug we caught early.”',
    author: 'Ya Min Shwe Sin,',
    role: 'Content & QA Assistant',
  },
];

export default function DevTeamPage() {
  const { t } = useLanguage();
  const [openMember, setOpenMember] = useState<string | null>(null);
  const [activeVoice, setActiveVoice] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visibleTimeline, setVisibleTimeline] = useState<Record<number, boolean>>({});
  const timelineRefs = useRef<(HTMLElement | null)[]>([]);

  // Escape key & outside click to close open team cards
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMember(null);
    };
    const onClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('.team-card')) {
        setOpenMember(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onClick);
    };
  }, []);

  // Timeline intersection observer
  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.idx);
            if (Number.isFinite(idx)) {
              setVisibleTimeline(prev => ({ ...prev, [idx]: true }));
            }
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    timelineRefs.current.forEach(el => { if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  // Auto-advance voice slider every 8s unless paused
  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setActiveVoice(v => (v + 1) % VOICES.length);
    }, 8000);
    return () => window.clearInterval(id);
  }, [paused]);

  return (
    <div className="page-body relative overflow-hidden">
      <div className="balloon-field" aria-hidden="true">
        <span className="balloon balloon--1" />
        <span className="balloon balloon--2" />
        <span className="balloon balloon--3" />
        <span className="balloon balloon--4" />
        <span className="balloon balloon--5" />
      </div>

      <main className="page-content">
        <section className="about-section" id="about">
          <h1 className="about-heading">{t('about_heading', DICT)}</h1>
          <p className="about-description">
            We are students who gained admission to the University of Technology (Yadanarpon Cyber City) for the 12th intake
            (Academic Year 2022-2023). As students majoring in Information Science and Technology, we undertook a group project
            during the second semester of our third year (Academic Year 2024-2025) to develop a website that could be used by
            admitted (new) students and current students of the University for registration. As this was a group project, the
            selection of the group leader and the designation of group members were carried out by the third-year students,
            ourselves, on August 1, 2025. The team collaborated on fundamental tasks such as requesting the registration form
            and necessary documents from the Student Affairs Office, with each member taking ownership of specific
            responsibilities they could handle, and setting deadlines for those tasks. Furthermore, the group members repeatedly
            convened during breaks in class and on holidays to prepare and supplement the website requirements, conduct testing,
            detect errors, and correct them together. On September 12, 2025, we presented and discussed our registration project
            in front of the University Registrar, as well as Professors and Lecturers from the Department of Information Science
            and Technology. Within the short span of only 43 days, we exerted our best efforts, combining our skills and intellect.
            The outcome of that effort was further refined and supplemented, allowing us to create a website that can now be
            utilized not only by the University&apos;s students but also by prospective students interested in learning more about
            the University. The followings are the third-year students from the Academic Year 2024-2025 who participated in this
            website development:
          </p>
        </section>

        <section className="team-section" id="team">
          <h2>{t('team_heading', DICT)}</h2>

          {ROLE_GROUPS.map(group => (
            <div className="role-group" key={group.label}>
              <header>
                <span className="role-label">{group.label}</span>
                <hr />
              </header>
              <div className="role-grid">
                {group.members.map(member => {
                  const isOpen = openMember === member.id;
                  return (
                    <article
                      key={member.id}
                      className={`team-card${isOpen ? ' is-open' : ''}`}
                      data-member={member.id}
                      onMouseEnter={() => {
                        if (openMember && openMember !== member.id) setOpenMember(null);
                      }}
                    >
                      <div className="card-front">
                        <div className="avatar-wrapper">
                          <img src={member.img} alt={member.alt} loading="lazy" />
                        </div>
                        <h3>{member.name}</h3>
                        <p className="role" style={member.smallRole ? { fontSize: 'smaller' } : undefined}>
                          {member.role}
                        </p>
                      </div>
                      <div className="card-detail" aria-hidden={!isOpen}>
                        <div className="detail-avatar">
                          <img src={member.img} alt={`${member.alt} portrait`} loading="lazy" />
                        </div>
                        <div className="detail-content">
                          <h4>{member.detailName ?? member.name}</h4>
                          <p style={member.xsRole ? { fontSize: 'x-small' } : member.smallRole ? { fontSize: 'smaller' } : undefined}>
                            <span>Role:</span> {member.role}
                          </p>
                          <p>
                            <span>Year:</span> {member.year}
                          </p>
                          <p>
                            <span>Contact:</span>{' '}
                            <a href={`mailto:${member.email}`} style={{ fontSize: 'smaller' }}>
                              {member.email}
                            </a>
                          </p>
                        </div>
                      </div>
                      <button
                        className="card-toggle"
                        type="button"
                        aria-expanded={isOpen}
                        aria-label={`Show details for ${member.name}`}
                        onClick={e => {
                          e.preventDefault();
                          e.stopPropagation();
                          setOpenMember(prev => (prev === member.id ? null : member.id));
                        }}
                      />
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        <section className="timeline-section" id="journey">
          <h2>{t('journey_heading', DICT)}</h2>
          <p className="section-subtitle">{t('journey_subtitle', DICT)}</p>
          <div className="timeline">
            {JOURNEY_ITEMS.map((item, idx) => (
              <article
                key={item.date}
                ref={el => { timelineRefs.current[idx] = el; }}
                data-idx={idx}
                className={`timeline-item${visibleTimeline[idx] ? ' is-visible' : ''}`}
              >
                <div className="timeline-marker" aria-hidden="true" />
                <div className="timeline-content" tabIndex={0}>
                  <span className="timeline-date">{item.date}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="voices-section" id="voices">
          <h2>{t('voices_heading', DICT)}</h2>
          <p className="section-subtitle">{t('voices_subtitle', DICT)}</p>
          <div
            className="voice-slider"
            role="region"
            aria-label="Team reflections"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <button
              className="voice-control voice-control--prev"
              type="button"
              aria-label="Previous reflection"
              onClick={() => setActiveVoice(v => (v - 1 + VOICES.length) % VOICES.length)}
            />
            <div className="voice-window">
              {VOICES.map((voice, idx) => {
                const isActive = idx === activeVoice;
                return (
                  <article
                    key={voice.author}
                    className={`voice-slide${isActive ? ' is-active' : ''}`}
                    id={`voice-slide-${idx}`}
                    aria-hidden={!isActive}
                  >
                    <blockquote>{voice.quote}</blockquote>
                    <p className="voice-author">
                      <span>{voice.author}</span> {voice.role}
                    </p>
                  </article>
                );
              })}
            </div>
            <button
              className="voice-control voice-control--next"
              type="button"
              aria-label="Next reflection"
              onClick={() => setActiveVoice(v => (v + 1) % VOICES.length)}
            />
            <div className="voice-dots" role="tablist" aria-label="Choose reflection">
              {VOICES.map((voice, idx) => {
                const isActive = idx === activeVoice;
                return (
                  <button
                    key={voice.author}
                    type="button"
                    className={`voice-dot${isActive ? ' is-active' : ''}`}
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`voice-slide-${idx}`}
                    onClick={() => setActiveVoice(idx)}
                  >
                    <span className="visually-hidden">Reflection {idx + 1}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <div className="cta-wrapper flex flex-wrap items-center justify-center gap-4">
          <a className="cta-button" href="/dev-team-game.html">
            <i className="fas fa-gamepad mr-2" />
            {t('play_game', DICT)}
          </a>
          <Link className="cta-button" to="/">
            {t('back_home', DICT)}
          </Link>
        </div>
      </main>
    </div>
  );
}
