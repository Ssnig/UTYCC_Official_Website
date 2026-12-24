import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { adminApi, ApiError } from '../api/client';
import type { PreApprovedStudent } from './types';
import { formatDate } from './types';
import { Field, Icons, Modal, useConfirm, useToasts } from './ui';

interface PreApprovedForm {
  sequence_no: string;
  seat_no: string;
  student_name_mm: string;
  nrc: string;
  dob: string;
  is_applying: boolean;
}

const emptyForm = (): PreApprovedForm => ({
  sequence_no: '',
  seat_no: '',
  student_name_mm: '',
  nrc: '',
  dob: '',
  is_applying: false,
});

export default function PreApprovedPage() {
  const { showToast, ToastWrap } = useToasts();
  const { ask, ConfirmDialog } = useConfirm();

  const [students, setStudents] = useState<PreApprovedStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest');

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<PreApprovedForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { sort };
      if (q.trim()) params.q = q.trim();
      const res = await adminApi.preApproved(params);
      setStudents(res.students || []);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load pre-approved students', 'error');
    } finally {
      setLoading(false);
    }
  }, [q, sort, showToast]);

  useEffect(() => {
    const t = setTimeout(() => {
      loadList();
    }, 200);
    return () => clearTimeout(t);
  }, [loadList]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm());
    setShowModal(true);
  };

  const openEdit = (s: PreApprovedStudent) => {
    setEditingId(s.id);
    setForm({
      sequence_no: s.sequence_no || '',
      seat_no: s.seat_no || '',
      student_name_mm: s.student_name_mm || '',
      nrc: s.nrc || '',
      dob: s.dob ? String(s.dob).split('T')[0] : '',
      is_applying: !!s.is_applying,
    });
    setShowModal(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.sequence_no.trim() || !form.seat_no.trim() || !form.student_name_mm.trim() || !form.nrc.trim() || !form.dob) {
      showToast('All fields are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        sequence_no: form.sequence_no.trim(),
        seat_no: form.seat_no.trim(),
        student_name_mm: form.student_name_mm.trim(),
        nrc: form.nrc.trim(),
        dob: form.dob,
        is_applying: form.is_applying,
      };
      if (editingId) {
        await adminApi.updatePreApproved(editingId, payload);
        showToast('Pre-approved student updated.', 'success');
      } else {
        await adminApi.createPreApproved(payload);
        showToast('Pre-approved student added.', 'success');
      }
      setShowModal(false);
      await loadList();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (s: PreApprovedStudent) => {
    const ok = await ask(
      'Delete Pre-Approved Student',
      `Remove "${s.student_name_mm}" (${s.seat_no}) from the pre-approved list?`,
      'destructive'
    );
    if (!ok) return;
    try {
      await adminApi.deletePreApproved(s.id);
      showToast('Student removed from pre-approved list.', 'success');
      await loadList();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div>
      <div className="admin-section-header">
        <div className="admin-toolbar">
          <div className="admin-search">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            <input
              type="text"
              placeholder="Search sequence no, seat no, name, NRC…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <div className="admin-field">
            <select value={sort} onChange={(e) => setSort(e.target.value as 'newest' | 'oldest')} aria-label="Sort order">
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>

          <div className="spacer" />

          <button type="button" className="btn primary" onClick={openCreate}>
            {Icons.plus} Add Pre-Approved
          </button>
        </div>
      </div>

      <div className="admin-table-wrap admin-plain-table-wrap">
        <table className="admin-plain-table">
          <thead>
            <tr>
              <th>Sequence No</th>
              <th>Seat No</th>
              <th>Student Name (MM)</th>
              <th>NRC</th>
              <th>DOB</th>
              <th>Applying</th>
              <th style={{ width: 120 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32 }}>Loading…</td></tr>
            ) : students.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'hsl(var(--adm-muted-foreground))' }}>No pre-approved students found.</td></tr>
            ) : (
              students.map((s) => (
                <tr key={s.id}>
                  <td>{s.sequence_no}</td>
                  <td>{s.seat_no}</td>
                  <td style={{ fontWeight: 600 }}>{s.student_name_mm}</td>
                  <td>{s.nrc}</td>
                  <td>{formatDate(s.dob)}</td>
                  <td>{s.is_applying ? 'Yes' : 'No'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn ghost icon-btn" title="Edit" onClick={() => openEdit(s)}>
                        {Icons.pencil}
                      </button>
                      <button type="button" className="btn destructive icon-btn" title="Delete" onClick={() => handleDelete(s)}>
                        {Icons.trash}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <Modal
          title={editingId ? 'Edit Pre-Approved Student' : 'Add Pre-Approved Student'}
          small
          onClose={() => setShowModal(false)}
          footer={(
            <>
              <button type="button" className="btn ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button type="submit" form="preapproved-form" className="btn primary" disabled={saving}>
                {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Add Student'}
              </button>
            </>
          )}
        >
          <form id="preapproved-form" onSubmit={handleSave} style={{ display: 'grid', gap: 14 }}>
            <Field label="Sequence No *">
              <input value={form.sequence_no} onChange={(e) => setForm({ ...form, sequence_no: e.target.value })} required />
            </Field>
            <Field label="Seat No *">
              <input value={form.seat_no} onChange={(e) => setForm({ ...form, seat_no: e.target.value })} required />
            </Field>
            <Field label="Student Name (Myanmar) *">
              <input value={form.student_name_mm} onChange={(e) => setForm({ ...form, student_name_mm: e.target.value })} required />
            </Field>
            <Field label="NRC *">
              <input value={form.nrc} onChange={(e) => setForm({ ...form, nrc: e.target.value })} required />
            </Field>
            <Field label="Date of Birth *">
              <input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} required />
            </Field>
            <div className="admin-field-checkbox">
              <input
                id="pa-applying"
                type="checkbox"
                checked={form.is_applying}
                onChange={(e) => setForm({ ...form, is_applying: e.target.checked })}
              />
              <label htmlFor="pa-applying">Currently Applying</label>
            </div>
          </form>
        </Modal>
      )}

      {ConfirmDialog}
      {ToastWrap}
    </div>
  );
}
