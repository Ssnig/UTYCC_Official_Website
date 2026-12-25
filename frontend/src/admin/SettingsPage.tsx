import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useOutletContext } from 'react-router-dom';
import { adminApi, ApiError } from '../api/client';
import type { AdminOutletContext } from './AdminLayout';
import type { AdminAccount } from './types';
import { Field, Icons, useConfirm, useToasts } from './ui';

export default function SettingsPage() {
  const { admin } = useOutletContext<AdminOutletContext>();
  const { showToast, ToastWrap } = useToasts();
  const { ask, ConfirmDialog } = useConfirm();

  const [darkMode, setDarkMode] = useState(() => {
    try { return localStorage.getItem('theme') === 'dark'; } catch { return false; }
  });

  // Site settings
  const [enrollmentStatus, setEnrollmentStatus] = useState('open');
  const [announcementStatus, setAnnouncementStatus] = useState('disabled');
  const [announcementText, setAnnouncementText] = useState('');
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);

  // Password change (all authenticated admins)
  const [currentPassword, setCurrentPassword] = useState('');
  const [nextPassword, setNextPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  // Admin accounts (super admin only)
  const [adminsList, setAdminsList] = useState<AdminAccount[]>([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newIsSuper, setNewIsSuper] = useState(false);
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  const loadSettings = useCallback(async () => {
    setLoadingSettings(true);
    try {
      const res = await adminApi.settings();
      setEnrollmentStatus(res.enrollment_status ?? 'open');
      setAnnouncementStatus(res.announcement_status ?? 'disabled');
      setAnnouncementText(res.announcement_text ?? '');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load settings', 'error');
    } finally {
      setLoadingSettings(false);
    }
  }, [showToast]);

  const loadAdmins = useCallback(async () => {
    if (!admin.isSuperAdmin) return;
    setLoadingAdmins(true);
    try {
      const res = await adminApi.admins();
      setAdminsList(res.admins || []);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load admin accounts', 'error');
    } finally {
      setLoadingAdmins(false);
    }
  }, [admin.isSuperAdmin, showToast]);

  useEffect(() => {
    loadSettings();
    loadAdmins();
  }, [loadSettings, loadAdmins]);

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch { /* ignore */ }
    if (next) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await adminApi.saveSettings({
        enrollment_status: enrollmentStatus,
        announcement_status: announcementStatus,
        announcement_text: announcementText,
      });
      showToast('Site settings saved.', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to save settings', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentPassword || nextPassword.length < 8) {
      showToast('Enter your current password and a new password of at least 8 characters.', 'warning');
      return;
    }
    if (nextPassword !== confirmPassword) {
      showToast('New password and confirmation do not match.', 'warning');
      return;
    }
    setChangingPassword(true);
    try {
      await adminApi.changePassword({ currentPassword, newPassword: nextPassword });
      showToast('Password updated. Other sessions have been signed out.', 'success');
      setCurrentPassword('');
      setNextPassword('');
      setConfirmPassword('');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to change password', 'error');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleCreateAdmin = async (e: FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim() || newPassword.length < 8) {
      showToast('Username and a password of at least 8 characters are required.', 'warning');
      return;
    }
    setCreatingAdmin(true);
    try {
      await adminApi.createAdmin({
        username: newUsername.trim(),
        password: newPassword,
        is_super_admin: newIsSuper,
      });
      showToast(`Admin "${newUsername.trim()}" created.`, 'success');
      setNewUsername('');
      setNewPassword('');
      setNewIsSuper(false);
      await loadAdmins();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to create admin', 'error');
    } finally {
      setCreatingAdmin(false);
    }
  };

  const handleDeleteAdmin = async (acc: AdminAccount) => {
    const name = acc.admin_user || acc.username || `Admin #${acc.id}`;
    const ok = await ask(
      'Delete Admin Account',
      `Permanently delete admin account "${name}"?`,
      'destructive'
    );
    if (!ok) return;
    try {
      await adminApi.deleteAdmin(acc.id);
      showToast('Admin account deleted.', 'success');
      await loadAdmins();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to delete admin', 'error');
    }
  };

  return (
    <div className="admin-cards">
      <div className="card">
        <h3><span className="icon">{Icons.settings}</span> Appearance</h3>
        <p className="card-description">Switch between light and dark theme for the admin panel.</p>
        <button type="button" className="btn ghost" onClick={toggleTheme}>
          {darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        </button>
      </div>

      <div className="card">
        <h3><span className="icon">{Icons.manage}</span> Site & Enrollment Settings</h3>
        <p className="card-description">Control public registration availability and homepage announcement banner.</p>
        {loadingSettings ? (
          <p>Loading settings…</p>
        ) : (
          <form onSubmit={handleSaveSettings} style={{ display: 'grid', gap: 14 }}>
            <Field label="Enrollment Status">
              <select value={enrollmentStatus} onChange={(e) => setEnrollmentStatus(e.target.value)}>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </select>
            </Field>

            <Field label="Announcement Banner">
              <select value={announcementStatus} onChange={(e) => setAnnouncementStatus(e.target.value)}>
                <option value="disabled">Disabled</option>
                <option value="enabled">Enabled</option>
              </select>
            </Field>

            <Field label="Announcement Text">
              <textarea
                rows={3}
                value={announcementText}
                onChange={(e) => setAnnouncementText(e.target.value)}
                placeholder="Enter announcement message…"
              />
            </Field>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn primary" disabled={savingSettings}>
                {savingSettings ? 'Saving…' : 'Save Settings'}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="card">
        <h3><span className="icon">{Icons.user}</span> Change Password</h3>
        <p className="card-description">Update your admin password. Changing your password immediately revokes all other active sessions.</p>
        <form onSubmit={handleChangePassword} style={{ display: 'grid', gap: 14 }}>
          <Field label="Current Password *">
            <input
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </Field>
          <Field label="New Password (min 8 chars) *">
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={nextPassword}
              onChange={(e) => setNextPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              required
            />
          </Field>
          <Field label="Confirm New Password *">
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              required
            />
          </Field>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn primary" disabled={changingPassword}>
              {changingPassword ? 'Updating…' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>

      {admin.isSuperAdmin && (
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h3><span className="icon">{Icons.user}</span> Admin Accounts (Super Admin)</h3>
          <p className="card-description">Create or remove administrator accounts.</p>

          <form onSubmit={handleCreateAdmin} className="admin-form-grid" style={{ marginBottom: 20 }}>
            <Field label="New Username *">
              <input
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="e.g. registrar2"
                required
              />
            </Field>
            <Field label="Password (min 8 chars) *">
              <input
                type="password"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                required
              />
            </Field>
            <div className="full" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <label className="admin-checkbox-label">
                <input
                  type="checkbox"
                  checked={newIsSuper}
                  onChange={(e) => setNewIsSuper(e.target.checked)}
                />
                <span>Grant Super Admin privileges</span>
              </label>
              <button type="submit" className="btn primary" disabled={creatingAdmin}>
                {Icons.plus} {creatingAdmin ? 'Creating…' : 'Create Admin'}
              </button>
            </div>
          </form>

          {loadingAdmins ? (
            <p>Loading admin accounts…</p>
          ) : (
            <ul className="admin-admin-list">
              {adminsList.map((acc) => {
                const isSuper = !!(acc.is_super_admin || acc.isSuperAdmin);
                const isSelf = acc.id === admin.id;
                return (
                  <li key={acc.id}>
                    <div>
                      <strong>{acc.admin_user || acc.username}</strong>
                      {isSuper ? (
                        <span className="admin-super-admin-badge">Super Admin</span>
                      ) : (
                        <span className="admin-admin-badge">Admin</span>
                      )}
                      {isSelf && <span style={{ marginLeft: 8, fontSize: 12, color: 'hsl(var(--adm-muted-foreground))' }}>(You)</span>}
                    </div>
                    <button
                      type="button"
                      className="btn destructive icon-btn"
                      disabled={isSelf}
                      title={isSelf ? 'Cannot delete your own account' : 'Delete admin'}
                      onClick={() => handleDeleteAdmin(acc)}
                    >
                      {Icons.trash}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {ConfirmDialog}
      {ToastWrap}
    </div>
  );
}
