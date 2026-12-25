import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { adminApi, ApiError } from '../api/client';
import type { Student } from './types';
import {
  ACADEMIC_YEAR_OPTIONS,
  DOCUMENT_LABELS,
  FILE_PLACEHOLDER,
  PHOTO_PLACEHOLDER,
  RESULT_MAJORS,
  formatDate,
  getParent,
  getPreferences,
  paymentStatusLabel,
  studentMajorLabel,
} from './types';
import { DTR, DetailGrid, Field, Icons, Modal, SectionHeader, useConfirm, useToasts } from './ui';

interface StudentFormState {
  year: string;
  academic_year: string;
  seat_no: string;
  entry_year: string;
  student_email: string;
  dormitory_preference: boolean;
  selected_major: string;
  student_name_mm: string;
  student_name_en: string;
  student_race: string;
  student_religion: string;
  student_nrc: string;
  student_dob: string;
  student_birthplace: string;
  state_region: string;
  township: string;
  student_phone: string;
  student_address: string;
  status: string;
  father_name_mm: string;
  father_name_en: string;
  father_nrc: string;
  father_phone: string;
  mother_name_mm: string;
  mother_name_en: string;
  mother_nrc: string;
  mother_phone: string;
}

const emptyForm = (): StudentFormState => ({
  year: 'First Year',
  academic_year: '',
  seat_no: '',
  entry_year: '',
  student_email: '',
  dormitory_preference: false,
  selected_major: '',
  student_name_mm: '',
  student_name_en: '',
  student_race: '',
  student_religion: '',
  student_nrc: '',
  student_dob: '',
  student_birthplace: '',
  state_region: '',
  township: '',
  student_phone: '',
  student_address: '',
  status: 'approved',
  father_name_mm: '',
  father_name_en: '',
  father_nrc: '',
  father_phone: '',
  mother_name_mm: '',
  mother_name_en: '',
  mother_nrc: '',
  mother_phone: '',
});

export default function StudentsPage() {
  const { showToast, ToastWrap } = useToasts();
  const { ask, ConfirmDialog } = useConfirm();

  const [students, setStudents] = useState<Student[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 20;
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [majorFilter, setMajorFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const [viewStudent, setViewStudent] = useState<Student | null>(null);
  const [viewPrefs, setViewPrefs] = useState<string[]>([]);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [form, setForm] = useState<StudentFormState>(emptyForm);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { page: String(page), limit: String(limit) };
      if (q.trim()) params.q = q.trim();
      if (statusFilter) params.status = statusFilter;
      if (yearFilter) params.year = yearFilter;
      if (majorFilter) params.major = majorFilter;

      const res = await adminApi.students(params);
      setStudents(res.students || []);
      setTotal(res.total ?? 0);
      setSelectedIds([]);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load students', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, q, statusFilter, yearFilter, majorFilter, showToast]);

  useEffect(() => {
    const t = setTimeout(() => {
      loadStudents();
    }, 200);
    return () => clearTimeout(t);
  }, [loadStudents]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const openView = async (s: Student) => {
    setViewStudent(s);
    setViewPrefs(getPreferences(s));
    try {
      const res = await adminApi.student(s.student_id);
      if (res?.student) {
        const merged: Student = {
          ...res.student,
          preferences: res.preferences ?? res.student.preferences,
        };
        setViewStudent(merged);
        setViewPrefs(getPreferences(merged));
      }
    } catch { /* ignore */ }
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm());
    setPhotoFile(null);
    setShowFormModal(true);
  };

  const openEdit = async (s: Student) => {
    setEditingId(s.student_id);
    setPhotoFile(null);
    let full = s;
    try {
      const res = await adminApi.student(s.student_id);
      if (res?.student) full = res.student;
    } catch { /* use row */ }

    const f = getParent(full, 'father');
    const m = getParent(full, 'mother');
    setForm({
      year: full.year || 'First Year',
      academic_year: full.academic_year || '',
      seat_no: full.seat_no || '',
      entry_year: full.entry_year || '',
      student_email: full.student_email || '',
      dormitory_preference: !!full.dormitory_preference,
      selected_major: full.selected_major || '',
      student_name_mm: full.student_name_mm || '',
      student_name_en: full.student_name_en || '',
      student_race: full.student_race || '',
      student_religion: full.student_religion || '',
      student_nrc: full.student_nrc || '',
      student_dob: full.student_dob ? String(full.student_dob).split('T')[0] : '',
      student_birthplace: full.student_birthplace || '',
      state_region: full.state_region || '',
      township: full.township || '',
      student_phone: full.student_phone || '',
      student_address: full.student_address || '',
      status: full.status || 'approved',
      father_name_mm: f.name_mm || '',
      father_name_en: f.name_en || '',
      father_nrc: f.nrc || '',
      father_phone: f.phone || '',
      mother_name_mm: m.name_mm || '',
      mother_name_en: m.name_en || '',
      mother_nrc: m.nrc || '',
      mother_phone: m.phone || '',
    });
    setShowFormModal(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.student_name_mm.trim() || !form.seat_no.trim() || !form.student_nrc.trim()) {
      showToast('Myanmar Name, Seat No, and NRC are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('year', form.year);
      fd.append('academic_year', form.academic_year);
      fd.append('seat_no', form.seat_no.trim());
      fd.append('entry_year', form.entry_year);
      fd.append('student_email', form.student_email);
      fd.append('dormitory_preference', form.dormitory_preference ? '1' : '0');
      fd.append('selected_major', form.selected_major);
      fd.append('student_name_mm', form.student_name_mm.trim());
      fd.append('student_name_en', form.student_name_en);
      fd.append('student_race', form.student_race);
      fd.append('student_religion', form.student_religion);
      fd.append('student_nrc', form.student_nrc.trim());
      if (form.student_dob) fd.append('student_dob', form.student_dob);
      fd.append('student_birthplace', form.student_birthplace);
      fd.append('state_region', form.state_region);
      fd.append('township', form.township);
      fd.append('student_phone', form.student_phone);
      fd.append('student_address', form.student_address);
      fd.append('status', form.status);
      if (photoFile) fd.append('student_photo', photoFile);

      if (editingId) {
        fd.append('father_name_mm', form.father_name_mm);
        fd.append('father_name_en', form.father_name_en);
        fd.append('father_nrc', form.father_nrc);
        fd.append('father_phone', form.father_phone);
        fd.append('mother_name_mm', form.mother_name_mm);
        fd.append('mother_name_en', form.mother_name_en);
        fd.append('mother_nrc', form.mother_nrc);
        fd.append('mother_phone', form.mother_phone);
        await adminApi.updateStudent(editingId, fd);
        showToast('Student updated successfully.', 'success');
      } else {
        await adminApi.createStudent(fd);
        showToast('Student created successfully.', 'success');
      }
      setShowFormModal(false);
      await loadStudents();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to save student', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = async (ids: number[]) => {
    if (!ids.length) return;
    const ok = await ask('Approve Students', `Approve ${ids.length} selected student(s)?`, 'success');
    if (!ok) return;
    try {
      const res = await adminApi.approveStudents(ids);
      showToast(`Approved ${res.approved ?? ids.length} student(s).`, 'success');
      await loadStudents();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Approve failed', 'error');
    }
  };

  const handleDelete = async (ids: number[]) => {
    if (!ids.length) return;
    const ok = await ask(
      'Delete Students',
      `Permanently delete ${ids.length} selected student(s) and their uploaded files?`,
      'destructive'
    );
    if (!ok) return;
    try {
      const res = await adminApi.deleteStudents(ids);
      showToast(`Deleted ${res.deleted ?? ids.length} student(s).`, 'success');
      await loadStudents();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Delete failed', 'error');
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === students.length && students.length > 0) setSelectedIds([]);
    else setSelectedIds(students.map((s) => s.student_id));
  };

  const viewFather = viewStudent ? getParent(viewStudent, 'father') : {};
  const viewMother = viewStudent ? getParent(viewStudent, 'mother') : {};

  return (
    <div>
      <div className="admin-section-header">
        <div className="admin-toolbar">
          <div className="admin-search">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            <input
              type="text"
              placeholder="Search name, seat no, NRC, email…"
              value={q}
              onChange={(e) => { setQ(e.target.value); setPage(1); }}
            />
          </div>

          <div className="admin-field">
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} aria-label="Status filter">
              <option value="">All Statuses</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          <div className="admin-field">
            <select value={yearFilter} onChange={(e) => { setYearFilter(e.target.value); setPage(1); }} aria-label="Year filter">
              <option value="">All Years</option>
              {ACADEMIC_YEAR_OPTIONS.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <div className="admin-field">
            <select value={majorFilter} onChange={(e) => { setMajorFilter(e.target.value); setPage(1); }} aria-label="Major filter">
              <option value="">All Majors</option>
              {RESULT_MAJORS.map((m) => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </div>

          <div className="spacer" />

          {selectedIds.length > 0 && (
            <>
              <button type="button" className="btn success" onClick={() => handleApprove(selectedIds)}>
                {Icons.check} Approve ({selectedIds.length})
              </button>
              <button type="button" className="btn destructive" onClick={() => handleDelete(selectedIds)}>
                {Icons.trash} Delete ({selectedIds.length})
              </button>
            </>
          )}
          <button type="button" className="btn primary" onClick={openCreate}>
            {Icons.plus} Add Student
          </button>
        </div>
      </div>

      <div className="admin-table-wrap">
        <table>
          <thead>
            <tr>
              <th style={{ width: 40 }}>
                <input
                  type="checkbox"
                  checked={students.length > 0 && selectedIds.length === students.length}
                  onChange={toggleSelectAll}
                  aria-label="Select all"
                />
              </th>
              <th>Student</th>
              <th>Seat No</th>
              <th>Year</th>
              <th>Major</th>
              <th>NRC</th>
              <th>Status</th>
              <th>Payment</th>
              <th style={{ width: 150 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 32 }}>Loading students…</td></tr>
            ) : students.length === 0 ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 32, color: 'hsl(var(--adm-muted-foreground))' }}>No students found.</td></tr>
            ) : (
              students.map((s) => (
                <tr key={s.student_id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(s.student_id)}
                      onChange={() => toggleSelect(s.student_id)}
                      aria-label={`Select ${s.student_name_en || s.student_name_mm}`}
                    />
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img
                        src={s.photo_url || PHOTO_PLACEHOLDER}
                        alt=""
                        style={{ width: 38, height: 38, borderRadius: 8, objectFit: 'cover' }}
                      />
                      <div>
                        <div style={{ fontWeight: 600 }}>{s.student_name_mm || 'N/A'}</div>
                        <div style={{ fontSize: 12, color: 'hsl(var(--adm-muted-foreground))' }}>
                          {s.student_name_en || s.student_email || ''}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>{s.seat_no || 'N/A'}</td>
                  <td>{s.year || 'N/A'}</td>
                  <td>{studentMajorLabel(s.selected_major) || 'N/A'}</td>
                  <td>{s.student_nrc || 'N/A'}</td>
                  <td>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: 999,
                      fontSize: 12,
                      fontWeight: 600,
                      background: s.status === 'approved' ? '#dcfce7' : '#fef3c7',
                      color: s.status === 'approved' ? '#166534' : '#92400e',
                    }}>
                      {s.status || 'pending'}
                    </span>
                  </td>
                  <td>{paymentStatusLabel(s.payment_status)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn ghost icon-btn" title="View" onClick={() => openView(s)}>
                        {Icons.eye}
                      </button>
                      <button type="button" className="btn ghost icon-btn" title="Edit" onClick={() => openEdit(s)}>
                        {Icons.pencil}
                      </button>
                      <button type="button" className="btn destructive icon-btn" title="Delete" onClick={() => handleDelete([s.student_id])}>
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

      <div className="admin-pagination">
        <span className="info">
          Showing {students.length} of {total} students (Page {page} of {totalPages})
        </span>
        <button type="button" className="btn ghost" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
          Previous
        </button>
        <button type="button" className="btn ghost" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
          Next
        </button>
      </div>

      {viewStudent && (
        <Modal
          title={`Student Details — ${viewStudent.student_name_mm || viewStudent.student_name_en || ''}`}
          onClose={() => setViewStudent(null)}
          footer={(
            <>
              <button type="button" className="btn ghost" onClick={() => setViewStudent(null)}>Close</button>
              <button type="button" className="btn primary" onClick={() => { const s = viewStudent; setViewStudent(null); openEdit(s); }}>
                {Icons.pencil} Edit
              </button>
            </>
          )}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <img
              src={viewStudent.photo_url || PHOTO_PLACEHOLDER}
              alt="Student"
              style={{ width: 96, height: 96, borderRadius: 12, objectFit: 'cover', border: '1px solid hsl(var(--adm-border))' }}
            />
            <div>
              <h3 style={{ margin: 0 }}>{viewStudent.student_name_mm}</h3>
              <p style={{ margin: '4px 0', color: 'hsl(var(--adm-muted-foreground))' }}>
                {viewStudent.student_name_en} • {viewStudent.seat_no}
              </p>
              <p style={{ margin: 0, fontSize: 13 }}>
                Status: <strong>{viewStudent.status || 'pending'}</strong> • Payment:{' '}
                <strong>{paymentStatusLabel(viewStudent.payment_status)}</strong>
              </p>
            </div>
          </div>

          <DetailGrid>
            <SectionHeader title="Academic & Personal Information" />
            <DTR k="Year" v={viewStudent.year} />
            <DTR k="Academic Year" v={viewStudent.academic_year} />
            <DTR k="Entry Year" v={viewStudent.entry_year} />
            <DTR k="Selected Major" v={studentMajorLabel(viewStudent.selected_major) || 'N/A'} />
            <DTR k="Preferences" v={viewPrefs.filter(Boolean).length ? viewPrefs.filter(Boolean).join(' → ') : 'None'} />
            <DTR k="Dormitory" v={viewStudent.dormitory_preference ? 'Yes' : 'No'} />
            <DTR k="NRC" v={viewStudent.student_nrc} />
            <DTR k="Date of Birth" v={formatDate(viewStudent.student_dob)} />
            <DTR k="Birthplace" v={viewStudent.student_birthplace} />
            <DTR k="Email" v={viewStudent.student_email} />
            <DTR k="Phone" v={viewStudent.student_phone} />
            <DTR k="Region / Township" v={`${viewStudent.state_region || 'N/A'} / ${viewStudent.township || 'N/A'}`} />
            <DTR k="Address" v={viewStudent.student_address} />

            <SectionHeader title="Parents Information" />
            <DTR k="Father (MM)" v={viewFather.name_mm} />
            <DTR k="Father (EN)" v={viewFather.name_en} />
            <DTR k="Father NRC" v={viewFather.nrc} />
            <DTR k="Father Phone" v={viewFather.phone} />
            <DTR k="Mother (MM)" v={viewMother.name_mm} />
            <DTR k="Mother (EN)" v={viewMother.name_en} />
            <DTR k="Mother NRC" v={viewMother.nrc} />
            <DTR k="Mother Phone" v={viewMother.phone} />
          </DetailGrid>

          {viewStudent.hostel_photo_url && (
            <div className="admin-payment-receipt-section">
              <h4 style={{ margin: '0 0 8px' }}>Hostel Photo</h4>
              <a href={viewStudent.hostel_photo_url} target="_blank" rel="noreferrer">
                <img src={viewStudent.hostel_photo_url} alt="Hostel" />
              </a>
            </div>
          )}

          {(viewStudent.payment_receipt_path || viewStudent.payment_receipt_path_url) && (
            <div className="admin-payment-receipt-section">
              <h4 style={{ margin: '0 0 8px' }}>Payment Receipt</h4>
              <a
                href={viewStudent.payment_receipt_path_url || viewStudent.payment_receipt_path || '#'}
                target="_blank"
                rel="noreferrer"
              >
                <img
                  src={viewStudent.payment_receipt_path_url || viewStudent.payment_receipt_path || FILE_PLACEHOLDER}
                  alt="Payment Receipt"
                />
              </a>
            </div>
          )}

          <div>
            <SectionHeader title="Uploaded Documents" />
            <div className="admin-documents-grid">
              {DOCUMENT_LABELS.map((doc) => {
                const url = viewStudent[doc.key] as string | null | undefined;
                if (!url) return null;
                return (
                  <div key={doc.key} className="admin-doc-item">
                    <a href={url} target="_blank" rel="noreferrer">
                      <img src={url} alt={doc.label} />
                      <p>{doc.label}</p>
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        </Modal>
      )}

      {showFormModal && (
        <Modal
          title={editingId ? 'Edit Student' : 'Add New Student'}
          onClose={() => setShowFormModal(false)}
          footer={(
            <>
              <button type="button" className="btn ghost" onClick={() => setShowFormModal(false)}>Cancel</button>
              <button type="submit" form="student-form" className="btn primary" disabled={saving}>
                {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Create Student'}
              </button>
            </>
          )}
        >
          <form id="student-form" onSubmit={handleSave} className="admin-form-grid">
            <Field label="Student Name (Myanmar) *">
              <input value={form.student_name_mm} onChange={(e) => setForm({ ...form, student_name_mm: e.target.value })} required />
            </Field>
            <Field label="Student Name (English)">
              <input value={form.student_name_en} onChange={(e) => setForm({ ...form, student_name_en: e.target.value })} />
            </Field>
            <Field label="Seat No *">
              <input value={form.seat_no} onChange={(e) => setForm({ ...form, seat_no: e.target.value })} required />
            </Field>
            <Field label="NRC *">
              <input value={form.student_nrc} onChange={(e) => setForm({ ...form, student_nrc: e.target.value })} required />
            </Field>
            <Field label="Year">
              <select value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })}>
                {ACADEMIC_YEAR_OPTIONS.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </Field>
            <Field label="Selected Major">
              <select value={form.selected_major} onChange={(e) => setForm({ ...form, selected_major: e.target.value })}>
                <option value="">None</option>
                {RESULT_MAJORS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </Field>
            <Field label="Academic Year">
              <input value={form.academic_year} onChange={(e) => setForm({ ...form, academic_year: e.target.value })} placeholder="e.g. 2025-2026" />
            </Field>
            <Field label="Entry Year">
              <input value={form.entry_year} onChange={(e) => setForm({ ...form, entry_year: e.target.value })} placeholder="e.g. 2024" />
            </Field>
            <Field label="Email">
              <input type="email" value={form.student_email} onChange={(e) => setForm({ ...form, student_email: e.target.value })} />
            </Field>
            <Field label="Phone">
              <input value={form.student_phone} onChange={(e) => setForm({ ...form, student_phone: e.target.value })} />
            </Field>
            <Field label="Date of Birth">
              <input type="date" value={form.student_dob} onChange={(e) => setForm({ ...form, student_dob: e.target.value })} />
            </Field>
            <Field label="Birthplace">
              <input value={form.student_birthplace} onChange={(e) => setForm({ ...form, student_birthplace: e.target.value })} />
            </Field>
            <Field label="Race">
              <input value={form.student_race} onChange={(e) => setForm({ ...form, student_race: e.target.value })} />
            </Field>
            <Field label="Religion">
              <input value={form.student_religion} onChange={(e) => setForm({ ...form, student_religion: e.target.value })} />
            </Field>
            <Field label="State / Region">
              <input value={form.state_region} onChange={(e) => setForm({ ...form, state_region: e.target.value })} />
            </Field>
            <Field label="Township">
              <input value={form.township} onChange={(e) => setForm({ ...form, township: e.target.value })} />
            </Field>
            <Field label="Address" full>
              <input value={form.student_address} onChange={(e) => setForm({ ...form, student_address: e.target.value })} />
            </Field>
            <Field label="Status">
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
              </select>
            </Field>
            <Field label="Student Photo">
              <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} />
            </Field>
            <div className="admin-field-checkbox full">
              <input
                id="dorm-pref"
                type="checkbox"
                checked={form.dormitory_preference}
                onChange={(e) => setForm({ ...form, dormitory_preference: e.target.checked })}
              />
              <label htmlFor="dorm-pref">Requests Dormitory Accommodation</label>
            </div>

            {editingId && (
              <>
                <SectionHeader title="Parents Information" />
                <Field label="Father Name (MM)">
                  <input value={form.father_name_mm} onChange={(e) => setForm({ ...form, father_name_mm: e.target.value })} />
                </Field>
                <Field label="Father Name (EN)">
                  <input value={form.father_name_en} onChange={(e) => setForm({ ...form, father_name_en: e.target.value })} />
                </Field>
                <Field label="Father NRC">
                  <input value={form.father_nrc} onChange={(e) => setForm({ ...form, father_nrc: e.target.value })} />
                </Field>
                <Field label="Father Phone">
                  <input value={form.father_phone} onChange={(e) => setForm({ ...form, father_phone: e.target.value })} />
                </Field>
                <Field label="Mother Name (MM)">
                  <input value={form.mother_name_mm} onChange={(e) => setForm({ ...form, mother_name_mm: e.target.value })} />
                </Field>
                <Field label="Mother Name (EN)">
                  <input value={form.mother_name_en} onChange={(e) => setForm({ ...form, mother_name_en: e.target.value })} />
                </Field>
                <Field label="Mother NRC">
                  <input value={form.mother_nrc} onChange={(e) => setForm({ ...form, mother_nrc: e.target.value })} />
                </Field>
                <Field label="Mother Phone">
                  <input value={form.mother_phone} onChange={(e) => setForm({ ...form, mother_phone: e.target.value })} />
                </Field>
              </>
            )}
          </form>
        </Modal>
      )}

      {ConfirmDialog}
      {ToastWrap}
    </div>
  );
}
