import { useCallback, useEffect, useRef, useState } from 'react';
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
import { DTR, DetailGrid, Icons, Modal, SectionHeader, useConfirm, useToasts } from './ui';

export default function DashboardPage() {
  const { showToast, ToastWrap } = useToasts();
  const { ask, ConfirmDialog } = useConfirm();

  const [students, setStudents] = useState<Student[]>([]);
  const [totalPending, setTotalPending] = useState(0);
  const [totalApproved, setTotalApproved] = useState(0);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [majorFilter, setMajorFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const [detailStudent, setDetailStudent] = useState<Student | null>(null);
  const [detailPrefs, setDetailPrefs] = useState<string[]>([]);
  const lastUpdateRef = useRef<string>(new Date().toISOString());

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const params: Record<string, string> = { status: 'pending', limit: '100' };
      if (q.trim()) params.q = q.trim();
      if (yearFilter) params.year = yearFilter;
      if (majorFilter) params.major = majorFilter;

      const [pendingRes, approvedRes] = await Promise.all([
        adminApi.students(params),
        adminApi.students({ status: 'approved', limit: '1' }),
      ]);

      setStudents(pendingRes.students || []);
      setTotalPending(pendingRes.total ?? (pendingRes.students?.length || 0));
      setTotalApproved(approvedRes.total ?? 0);
      setSelectedIds([]);
      lastUpdateRef.current = new Date().toISOString();
    } catch (err) {
      if (!silent) {
        const msg = err instanceof ApiError ? err.message : 'Failed to load registrations';
        showToast(msg, 'error');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [q, yearFilter, majorFilter, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadData]);

  // Poll for changes every 15s (replaces Admin/check_update.php)
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await adminApi.changes(lastUpdateRef.current);
        if (res?.changed) {
          lastUpdateRef.current = res.last_update || new Date().toISOString();
          loadData(true);
        } else if (res?.last_update) {
          lastUpdateRef.current = res.last_update;
        }
      } catch { /* ignore polling errors */ }
    }, 15000);
    return () => clearInterval(interval);
  }, [loadData]);

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === students.length && students.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(students.map((s) => s.student_id));
    }
  };

  const handleApprove = async (ids: number[]) => {
    if (!ids.length) return;
    const ok = await ask(
      'Approve Registrations',
      `Approve ${ids.length} selected student registration(s)? Welcome emails will be sent automatically.`,
      'success'
    );
    if (!ok) return;
    try {
      const res = await adminApi.approveStudents(ids);
      showToast(`Approved ${res.approved ?? ids.length} student(s).`, 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Approval failed', 'error');
    }
  };

  const handleDelete = async (ids: number[]) => {
    if (!ids.length) return;
    const ok = await ask(
      'Reject & Delete Registrations',
      `Permanently delete ${ids.length} selected registration(s) and their uploaded files?`,
      'destructive'
    );
    if (!ok) return;
    try {
      const res = await adminApi.deleteStudents(ids);
      showToast(`Deleted ${res.deleted ?? ids.length} registration(s).`, 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Delete failed', 'error');
    }
  };

  const openDetails = async (student: Student) => {
    setDetailStudent(student);
    setDetailPrefs(getPreferences(student));
    try {
      const res = await adminApi.student(student.student_id);
      if (res?.student) {
        const merged: Student = {
          ...res.student,
          preferences: res.preferences ?? res.student.preferences,
        };
        setDetailStudent(merged);
        setDetailPrefs(getPreferences(merged));
      }
    } catch { /* fallback to row data */ }
  };

  const father = detailStudent ? getParent(detailStudent, 'father') : {};
  const mother = detailStudent ? getParent(detailStudent, 'mother') : {};

  return (
    <div>
      <div className="admin-stat-cards">
        <div className="admin-stat-card">
          <h3>Pending Registrations</h3>
          <div className="value">{totalPending}</div>
        </div>
        <div className="admin-stat-card">
          <h3>Approved Students</h3>
          <div className="value">{totalApproved}</div>
        </div>
        <div className="admin-stat-card">
          <h3>Total Applications</h3>
          <div className="value">{totalPending + totalApproved}</div>
        </div>
      </div>

      <div className="admin-section">
        <div className="admin-section-header">
          <h2>Pending Registration Queue</h2>
          <div className="admin-toolbar">
            <div className="admin-search">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
              <input
                type="text"
                placeholder="Search name, seat no, NRC, email…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>

            <div className="admin-field">
              <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} aria-label="Filter by year">
                <option value="">All Years</option>
                {ACADEMIC_YEAR_OPTIONS.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <div className="admin-field">
              <select value={majorFilter} onChange={(e) => setMajorFilter(e.target.value)} aria-label="Filter by major">
                <option value="">All Majors</option>
                {RESULT_MAJORS.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>

            <div className="spacer" />

            <button
              type="button"
              className="btn success"
              disabled={!selectedIds.length}
              onClick={() => handleApprove(selectedIds)}
            >
              {Icons.check} Approve ({selectedIds.length})
            </button>
            <button
              type="button"
              className="btn destructive"
              disabled={!selectedIds.length}
              onClick={() => handleDelete(selectedIds)}
            >
              {Icons.trash} Delete ({selectedIds.length})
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
                <th>Payment</th>
                <th>Submitted</th>
                <th style={{ width: 150 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: 32 }}>Loading registrations…</td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: 32, color: 'hsl(var(--adm-muted-foreground))' }}>
                    No pending registrations found.
                  </td>
                </tr>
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
                    <td>{paymentStatusLabel(s.payment_status)}</td>
                    <td>{formatDate(s.date || s.updated_at)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn ghost icon-btn"
                          title="View Details"
                          onClick={() => openDetails(s)}
                        >
                          {Icons.eye}
                        </button>
                        <button
                          type="button"
                          className="btn success icon-btn"
                          title="Approve"
                          onClick={() => handleApprove([s.student_id])}
                        >
                          {Icons.check}
                        </button>
                        <button
                          type="button"
                          className="btn destructive icon-btn"
                          title="Delete"
                          onClick={() => handleDelete([s.student_id])}
                        >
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
      </div>

      {detailStudent && (
        <Modal
          title={`Registration Details — ${detailStudent.student_name_mm || detailStudent.student_name_en || ''}`}
          onClose={() => setDetailStudent(null)}
          footer={(
            <>
              <button type="button" className="btn ghost" onClick={() => setDetailStudent(null)}>
                Close
              </button>
              <button
                type="button"
                className="btn destructive"
                onClick={async () => {
                  const id = detailStudent.student_id;
                  setDetailStudent(null);
                  await handleDelete([id]);
                }}
              >
                {Icons.trash} Delete
              </button>
              <button
                type="button"
                className="btn success"
                onClick={async () => {
                  const id = detailStudent.student_id;
                  setDetailStudent(null);
                  await handleApprove([id]);
                }}
              >
                {Icons.check} Approve
              </button>
            </>
          )}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <img
              src={detailStudent.photo_url || PHOTO_PLACEHOLDER}
              alt="Student"
              style={{ width: 96, height: 96, borderRadius: 12, objectFit: 'cover', border: '1px solid hsl(var(--adm-border))' }}
            />
            <div>
              <h3 style={{ margin: 0 }}>{detailStudent.student_name_mm}</h3>
              <p style={{ margin: '4px 0', color: 'hsl(var(--adm-muted-foreground))' }}>
                {detailStudent.student_name_en} • {detailStudent.seat_no}
              </p>
              <p style={{ margin: 0, fontSize: 13 }}>
                Status: <strong>{detailStudent.status || 'pending'}</strong> • Payment:{' '}
                <strong>{paymentStatusLabel(detailStudent.payment_status)}</strong>
              </p>
            </div>
          </div>

          <DetailGrid>
            <SectionHeader title="Academic & Personal Information" />
            <DTR k="Year" v={detailStudent.year} />
            <DTR k="Academic Year" v={detailStudent.academic_year} />
            <DTR k="Entry Year" v={detailStudent.entry_year} />
            <DTR k="Selected Major" v={studentMajorLabel(detailStudent.selected_major) || 'N/A'} />
            <DTR
              k="Preferences"
              v={detailPrefs.filter(Boolean).length ? detailPrefs.filter(Boolean).join(' → ') : 'None'}
            />
            <DTR k="Dormitory" v={detailStudent.dormitory_preference ? 'Yes' : 'No'} />
            <DTR k="NRC" v={detailStudent.student_nrc} />
            <DTR k="Date of Birth" v={formatDate(detailStudent.student_dob)} />
            <DTR k="Birthplace" v={detailStudent.student_birthplace} />
            <DTR k="Race / Religion" v={`${detailStudent.student_race || 'N/A'} / ${detailStudent.student_religion || 'N/A'}`} />
            <DTR k="Email" v={detailStudent.student_email} />
            <DTR k="Phone" v={detailStudent.student_phone} />
            <DTR k="Region / Township" v={`${detailStudent.state_region || 'N/A'} / ${detailStudent.township || 'N/A'}`} />
            <DTR k="Address" v={detailStudent.student_address} />

            <SectionHeader title="Parents Information" />
            <DTR k="Father (MM)" v={father.name_mm} />
            <DTR k="Father (EN)" v={father.name_en} />
            <DTR k="Father NRC" v={father.nrc} />
            <DTR k="Father Phone" v={father.phone} />
            <DTR k="Mother (MM)" v={mother.name_mm} />
            <DTR k="Mother (EN)" v={mother.name_en} />
            <DTR k="Mother NRC" v={mother.nrc} />
            <DTR k="Mother Phone" v={mother.phone} />
          </DetailGrid>

          {detailStudent.hostel_photo_url && (
            <div className="admin-payment-receipt-section">
              <h4 style={{ margin: '0 0 8px' }}>Hostel Photo</h4>
              <a href={detailStudent.hostel_photo_url} target="_blank" rel="noreferrer">
                <img src={detailStudent.hostel_photo_url} alt="Hostel" />
              </a>
            </div>
          )}

          {(detailStudent.payment_receipt_path || detailStudent.payment_receipt_path_url) && (
            <div className="admin-payment-receipt-section">
              <h4 style={{ margin: '0 0 8px' }}>Payment Receipt</h4>
              <a
                href={detailStudent.payment_receipt_path_url || detailStudent.payment_receipt_path || '#'}
                target="_blank"
                rel="noreferrer"
              >
                <img
                  src={detailStudent.payment_receipt_path_url || detailStudent.payment_receipt_path || FILE_PLACEHOLDER}
                  alt="Payment Receipt"
                />
              </a>
            </div>
          )}

          <div>
            <SectionHeader title="Uploaded Documents" />
            <div className="admin-documents-grid">
              {DOCUMENT_LABELS.map((doc) => {
                const url = detailStudent[doc.key] as string | null | undefined;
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

      {ConfirmDialog}
      {ToastWrap}
    </div>
  );
}
