import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';

export interface SkillItem {
  icon: ReactNode;
  iconBg: string; // e.g. 'bg-blue-500'
  title: string;
  description: string; // Myanmar text from data-description (never translated in legacy)
}

// Port of JS/Des_Major.js: a shared description panel above the card grid.
// Desktop (>=1024px): hover shows the card's description, mouseleave hides.
// Mobile (<1024px): tap toggles the panel and it is inserted into the grid
// directly before the tapped card; it returns above the grid 200ms after hide.
export default function SkillCardGrid({ skills, tapText }: { skills: SkillItem[]; tapText: string }) {
  const [active, setActive] = useState<number | null>(null);
  const [text, setText] = useState(tapText);
  const [visible, setVisible] = useState(true); // legacy markup starts with opacity-100
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 1024);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Keep the hint text in sync when the language changes and nothing is active.
  useEffect(() => {
    if (active === null) setText(tapText);
  }, [tapText, active]);

  const show = (i: number) => {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
    setText(skills[i].description);
    setVisible(true);
    setActive(i);
  };

  const hide = () => {
    setVisible(false);
    // Legacy keeps the box in place for the 200ms fade-out, then moves it back.
    hideTimer.current = setTimeout(() => setActive(null), 200);
  };

  useEffect(() => () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
  }, []);

  const boxClass = `transition-opacity duration-200 ${visible ? 'opacity-100' : 'opacity-0'} ease-in-out w-full h-24 bg-white rounded-xl shadow-lg flex mb-8 italic items-center justify-center p-4 text-center text-gray-700`;
  const descBox = (
    <div id="descriptionBox" className={boxClass}>
      <p id="descriptionText">{text}</p>
    </div>
  );

  // On mobile the box is moved inside the grid, right before the active card.
  const inGrid = isMobile && active !== null;

  return (
    <div id="skillCardContainer">
      {!inGrid && descBox}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {skills.map((skill, i) => (
          <Fragment key={i}>
            {inGrid && active === i && descBox}
            <div
              className="skill-card group relative w-full h-40 bg-white rounded-xl shadow-lg flex flex-col items-center justify-center text-center transition-all duration-300 hover:scale-105 hover:shadow-2xl"
              onMouseEnter={() => { if (!isMobile) show(i); }}
              onMouseLeave={() => { if (!isMobile) hide(); }}
              onClick={() => {
                if (isMobile) {
                  if (active === i) hide();
                  else show(i);
                }
              }}
            >
              <div className={`${skill.iconBg} text-white rounded-full p-4 mb-4`}>
                {skill.icon}
              </div>
              <h3 className="text-lg font-bold text-sm p-1">{skill.title}</h3>
            </div>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
