import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi, ApiError } from '../api/client';
import './admin.css';

interface LoginToast {
  id: number;
  message: string;
}

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toasts, setToasts] = useState<LoginToast[]>([]);

  useEffect(() => {
    let active = true;
    adminApi.me()
      .then((res) => {
        if (active && res?.admin) {
          navigate('/admin', { replace: true });
        }
      })
      .catch(() => { /* not logged in */ });
    return () => { active = false; };
  }, [navigate]);

  const pushToast = (message: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      pushToast('Please enter both username and password.');
      return;
    }
    setSubmitting(true);
    try {
      await adminApi.login(username.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        pushToast(err.data?.error || err.message || 'Invalid username or password');
      } else {
        pushToast('Login failed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-login">
      <div className="login-card">
        <div className="login-form-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <img
              src="/Img/logo/utycc_logo_favicon/logo.png"
              alt="UTYCC Logo"
              style={{ width: 44, height: 44, objectFit: 'contain' }}
            />
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: 0 }}>
                UTYCC Admin
              </h1>
              <p style={{ fontSize: 13, color: '#64748b', margin: 0 }}>
                Sign in to manage student registrations & site content
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>
            <div className="admin-field">
              <label htmlFor="admin-username">Username</label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter admin username"
                required
              />
            </div>

            <div className="admin-field">
              <label htmlFor="admin-password">Password</label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{
                marginTop: 8,
                padding: '12px 16px',
                borderRadius: 10,
                border: 'none',
                background: 'hsl(220 83% 58%)',
                color: '#fff',
                fontWeight: 600,
                fontSize: 15,
                cursor: submitting ? 'not-allowed' : 'pointer',
                opacity: submitting ? 0.7 : 1,
              }}
            >
              {submitting ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        </div>

        <div className="login-image-panel">
          <img
            src="/Img/campus/1.jpg"
            alt="UTYCC Campus"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/Img/logo/utycc_logo_favicon/logo.png';
            }}
          />
        </div>
      </div>

      {toasts.length > 0 && (
        <div className="admin-login-toast-wrap">
          {toasts.map((t) => (
            <div key={t.id} className="admin-login-toast">
              <span>{t.message}</span>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#fff',
                  fontSize: 18,
                  cursor: 'pointer',
                  marginLeft: 12,
                }}
                aria-label="Close"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
