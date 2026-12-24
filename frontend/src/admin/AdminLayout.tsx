import { useEffect, useState } from 'react';
import { Outlet, NavLink, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { adminApi, ApiError } from '../api/client';
import type { AdminInfo } from './types';
import { Icons } from './ui';
import './admin.css';

const NAV = [
  { to: '/admin', label: 'Registrations', icon: Icons.dashboard, end: true },
  { to: '/admin/students', label: 'Students', icon: Icons.students },
  { to: '/admin/pre-approved', label: 'Pre-Approved', icon: Icons.preapproved },
  { to: '/admin/results', label: 'Results', icon: Icons.upload },
  { to: '/admin/stats', label: 'Manage Stats', icon: Icons.stats },
  { to: '/admin/activities', label: 'Upload Activity', icon: Icons.activity },
  { to: '/admin/support', label: 'Support', icon: Icons.support },
  { to: '/admin/settings', label: 'Settings', icon: Icons.settings },
];

const TITLES: [string, string][] = [
  ['/admin/students', 'Students Management'],
  ['/admin/pre-approved', 'Pre-Approved Students'],
  ['/admin/results', 'Exam Results'],
  ['/admin/stats', 'Manage Statistics'],
  ['/admin/activities', 'Upload Activity'],
  ['/admin/support', 'Support & Feedback'],
  ['/admin/settings', 'Admin Settings'],
];

export interface AdminOutletContext { admin: AdminInfo }

export default function AdminLayout() {
  const [admin, setAdmin] = useState<AdminInfo | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'fail'>('loading');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Apply persisted theme (ported from settings.php)
    try {
      const theme = localStorage.getItem('theme');
      if (theme === 'dark') document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
    } catch { /* ignore */ }

    adminApi.me()
      .then(res => {
        const a = res?.admin;
        if (!a) throw new Error('no admin');
        setAdmin({ id: a.id, user: a.user ?? a.username, isSuperAdmin: !!a.isSuperAdmin });
        setState('ok');
      })
      .catch((e) => setState(e instanceof ApiError && e.status === 401 ? 'fail' : 'fail'));
  }, []);

  const logout = async () => {
    try { await adminApi.logout(); } catch { /* ignore */ }
    navigate('/admin/login', { replace: true });
  };

  if (state === 'loading') {
    return <div className="admin-root" style={{ display: 'grid', placeItems: 'center', minHeight: '100dvh' }}>Loading…</div>;
  }
  if (state === 'fail' || !admin) {
    return <Navigate to="/admin/login" replace />;
  }

  const title = TITLES.find(([p]) => location.pathname.startsWith(p))?.[1] ?? 'Registrations';

  return (
    <div className="admin-root">
      <div className="admin-app">
        <aside className="admin-sidebar">
          <div className="admin-brand">
            <img src="/Img/logo/utycc_logo_favicon/logo.png" alt="UTYCC Logo" />
            <h1>UTYCC Admin</h1>
          </div>
          <nav className="admin-nav">
            {NAV.map(item => (
              <NavLink key={item.to} to={item.to} end={item.end}
                className={({ isActive }) => `admin-nav-link${isActive ? ' active' : ''}`}>
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <header className="admin-header">
          <div className="page-title">{title}</div>
          <div className="admin-user-info">
            {Icons.user}
            <span>{admin.user}</span>
            {admin.isSuperAdmin && <span className="admin-super-badge">Super Admin</span>}
          </div>
          <button className="btn ghost" onClick={logout}>Logout</button>
        </header>

        <main className="admin-main">
          <Outlet context={{ admin } satisfies AdminOutletContext} />
        </main>
      </div>
    </div>
  );
}
