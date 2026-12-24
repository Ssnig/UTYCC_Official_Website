import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';
import LogoGame from './LogoGame';

// Public layout: announcement bar is rendered inside SiteHeader's parent on the
// homepage via HomePage; header + footer wrap every public/registration page.
export default function PublicLayout() {
  const [loading, setLoading] = useState(true);

  // Preloader (loading.php equivalent — brief spinner fade)
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="bg-gray-100 min-h-screen flex flex-col">
      {loading && (
        <div id="preloader" style={{ opacity: 1, visibility: 'visible' }}>
          <div className="spinner" />
        </div>
      )}
      <SiteHeader />
      <div id="main-content" className="flex-1">
        <Outlet />
      </div>
      <SiteFooter />
      <LogoGame />
    </div>
  );
}
