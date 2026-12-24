import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { adminApi, ApiError } from '../api/client';
import { Field, Icons, useToasts } from './ui';

export default function StatsPage() {
  const { showToast, ToastWrap } = useToasts();
  const [studentsStat, setStudentsStat] = useState('3000');
  const [acceptanceRateStat, setAcceptanceRateStat] = useState('21');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.stats()
      .then((res) => {
        if (res.students_stat !== undefined) setStudentsStat(String(res.students_stat));
        if (res.acceptance_rate_stat !== undefined) setAcceptanceRateStat(String(res.acceptance_rate_stat));
      })
      .catch((err) => {
        showToast(err instanceof ApiError ? err.message : 'Failed to load statistics', 'error');
      })
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.saveStats({
        students_stat: studentsStat.trim(),
        acceptance_rate_stat: acceptanceRateStat.trim(),
      });
      showToast('Public statistics updated successfully.', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to save statistics', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <div className="card">
        <h3><span className="icon">{Icons.stats}</span> Public Homepage Statistics</h3>
        <p className="card-description">
          Configure the student count and acceptance rate displayed on the public UTYCC homepage.
        </p>

        {loading ? (
          <p>Loading statistics…</p>
        ) : (
          <form onSubmit={handleSave} style={{ display: 'grid', gap: 16 }}>
            <Field label="Total Students (students_stat)" hint="Displayed on the homepage counter (e.g. 3000)">
              <input
                type="number"
                min="0"
                value={studentsStat}
                onChange={(e) => setStudentsStat(e.target.value)}
                required
              />
            </Field>

            <Field label="Acceptance Rate % (acceptance_rate_stat)" hint="Percentage value (e.g. 21)">
              <input
                type="number"
                min="0"
                max="100"
                value={acceptanceRateStat}
                onChange={(e) => setAcceptanceRateStat(e.target.value)}
                required
              />
            </Field>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save Statistics'}
              </button>
            </div>
          </form>
        )}
      </div>
      {ToastWrap}
    </div>
  );
}
