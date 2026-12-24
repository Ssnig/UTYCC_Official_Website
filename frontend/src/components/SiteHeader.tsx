import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const NAV = [
  { to: '/about', my: 'ကျွန်ုပ်တို့အကြောင်း', en: 'About Us' },
  { to: '/activity', my: 'လှုပ်ရှားမှုများ', en: 'Activities' },
  { to: '/exam-results', my: 'အောင်စာရင်းများ', en: 'Exam Results' },
];

function LangSwitcher({ mobile = false }: { mobile?: boolean }) {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const flag = lang === 'my' ? 'mm' : 'gb';
  const label = lang === 'my' ? 'မြန်မာ' : 'English';

  return (
    <div className={`relative ${mobile ? 'mt-4 pt-4 border-t' : 'ml-4'}`}>
      <button
        onClick={() => setOpen(o => !o)}
        className={`relative flex items-center bg-gray-100 hover:bg-gray-200 rounded-md transition text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 ${mobile ? 'w-full py-2 pl-4 pr-10' : 'py-1.5 pl-3 pr-10'}`}
      >
        <img src={`https://flagcdn.com/w20/${flag}.png`} alt="" className="h-4 w-6 object-cover flex-shrink-0" />
        <span className={`ml-2 ${mobile ? 'ml-3' : ''}`}>{label}</span>
        <i className={`fas fa-chevron-down text-gray-500 pointer-events-none absolute ${mobile ? 'right-4 text-sm' : 'right-3 text-xs'}`} />
      </button>
      {open && (
        <div className={`absolute mt-1 ${mobile ? 'w-full' : 'w-auto min-w-full'} rounded-md bg-white shadow-lg z-20 ring-1 ring-black ring-opacity-5`}>
          {(['my', 'en'] as const).map(l => (
            <button
              key={l}
              onClick={() => { setLang(l); setOpen(false); }}
              className="whitespace-nowrap flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
            >
              <img src={`https://flagcdn.com/w20/${l === 'my' ? 'mm' : 'gb'}.png`} alt="" className="h-4 w-6 mr-3 object-cover flex-shrink-0" />
              <span>{l === 'my' ? 'မြန်မာ' : 'English'}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SiteHeader() {
  const { lang } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoClicks, setLogoClicks] = useState(0);
  const location = useLocation();

  // Easter egg: 10 clicks on the logo opens the canvas game (index.php behavior)
  const onLogoClick = () => {
    const next = logoClicks + 1;
    if (next >= 10) {
      window.dispatchEvent(new CustomEvent('utycc:logo-spam'));
      setLogoClicks(0);
    } else {
      setLogoClicks(next);
      setTimeout(() => setLogoClicks(c => (c === next ? 0 : c)), 3000);
    }
  };

  // Close mobile menu on navigation
  const nav = (to: string) => {
    setMenuOpen(false);
    return to;
  };

  return (
    <div className="bg-white shadow-md sticky top-0 z-50">
      <nav className="container mx-auto px-6 py-3 flex justify-between items-center">
        <Link to="/" onClick={(e) => { onLogoClick(); }} className="flex items-center space-x-3">
          <div className="p-2 rounded-lg">
            <img src="/Img/logo/utycc_logo_favicon/favicon.ico" alt="UTYCC Logo" />
          </div>
          <div>
            <span className="text-lg font-bold text-blue-900 block">UTYCC</span>
            <span className="text-xs text-gray-500">
              {lang === 'my' ? 'နည်းပညာတက္ကသိုလ် (ရတနာပုံဆိုက်ဘာစီးတီး)' : 'University of Technology (Yatanarpon Cyber City)'}
            </span>
          </div>
        </Link>
        <div className="hidden md:flex items-center space-x-6">
          {NAV.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `transition font-medium ${location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to))
                  ? 'text-blue-800'
                  : 'text-gray-700 hover:text-blue-800'}`}
            >
              {lang === 'my' ? item.my : item.en}
            </NavLink>
          ))}
          <LangSwitcher />
        </div>
        <button onClick={() => setMenuOpen(o => !o)} className="md:hidden text-blue-900" aria-label="Menu">
          <i className="fas fa-bars text-2xl" />
        </button>
      </nav>
      {menuOpen && (
        <div className="md:hidden px-6 pb-4 border-t bg-white">
          {NAV.map(item => (
            <Link
              key={item.to}
              to={nav(item.to)}
              className="block py-3 text-gray-700 hover:text-blue-800 transition font-medium border-b border-gray-100"
            >
              {lang === 'my' ? item.my : item.en}
            </Link>
          ))}
          <LangSwitcher mobile />
        </div>
      )}
    </div>
  );
}
