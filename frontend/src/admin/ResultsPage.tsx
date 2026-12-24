import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DragEvent, FormEvent } from 'react';
import { adminApi, ApiError } from '../api/client';
import type { ExamResult } from './types';
import { RESULT_MAJORS, RESULT_SEMESTER_MAP, RESULT_YEAR_MAP, formatDate } from './types';
import { Field, Icons, Modal, useConfirm, useToasts } from './ui';

export default function ResultsPage() {
  const { showToast, ToastWrap } = useToasts();
  const { ask, ConfirmDialog } = useConfirm();

  const [results, setResults] = useState<ExamResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterYear, setFilterYear] = useState('');
  const [filterSemester, setFilterSemester] = useState('');
  const [filterMajor, setFilterMajor] = useState('');

  // Upload state
  const [upYear, setUpYear] = useState('1');
  const [upSemester, setUpSemester] = useState('1');
  const [upMajor, setUpMajor] = useState('IST');
  const [files, setFiles] = useState<{ file: File; preview: string }[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Edit modal
  const [editing, setEditing] = useState<ExamResult | null>(null);
  const [editYear, setEditYear] = useState('1');
  const [editSemester, setEditSemester] = useState('1');
  const [editMajor, setEditMajor] = useState('IST');
  const [savingEdit, setSavingEdit] = useState(false);

  const loadResults = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filterYear) params.year = filterYear;
      if (filterSemester) params.semester = filterSemester;
      if (filterMajor) params.major = filterMajor;
      const res = await adminApi.results(params);
      setResults(res.results || []);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load exam results', 'error');
    } finally {
      setLoading(false);
    }
  }, [filterYear, filterSemester, filterMajor, showToast]);

  useEffect(() => {
    loadResults();
  }, [loadResults]);

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const next = Array.from(incoming)
      .filter((f) => f.type.startsWith('image/'))
      .map((file) => ({ file, preview: URL.createObjectURL(file) }));
    setFiles((prev) => [...prev, ...next]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    addFiles(e.dataTransfer.files);
  };

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!files.length) {
      showToast('Please select at least one result image.', 'warning');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('year', upYear);
      fd.append('semester', upSemester);
      fd.append('major', upMajor);
      for (const item of files) {
        fd.append('result_image', item.file);
      }
      const res = await adminApi.uploadResults(fd);
      const count = res.results?.length ?? files.length;
      showToast(`Uploaded ${count} result image(s).`, 'success');
      files.forEach((f) => URL.revokeObjectURL(f.preview));
      setFiles([]);
      await loadResults();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const openEdit = (r: ExamResult) => {
    setEditing(r);
    setEditYear(String(r.year));
    setEditSemester(String(r.semester));
    setEditMajor(String(r.major).toUpperCase());
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    try {
      await adminApi.updateResult(editing.id, {
        year: editYear,
        semester: editSemester,
        major: editMajor,
      });
      showToast('Result metadata updated.', 'success');
      setEditing(null);
      await loadResults();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Update failed', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (r: ExamResult) => {
    const ok = await ask(
      'Delete Exam Result',
      `Delete this ${RESULT_YEAR_MAP[r.year] || r.year} ${r.major} (${RESULT_SEMESTER_MAP[r.semester] || r.semester}) result image?`,
      'destructive'
    );
    if (!ok) return;
    try {
      await adminApi.deleteResult(r.id);
      showToast('Result deleted.', 'success');
      await loadResults();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Delete failed', 'error');
    }
  };

  const grouped = useMemo(() => {
    const map = new Map<string, Map<string, ExamResult[]>>();
    for (const r of results) {
      if (!map.has(r.year)) map.set(r.year, new Map());
      const byMajor = map.get(r.year)!;
      if (!byMajor.has(r.major)) byMajor.set(r.major, []);
      byMajor.get(r.major)!.push(r);
    }
    return Array.from(map.entries());
  }, [results]);

  return (
    <div>
      <div className="card" style={{ marginBottom: 24 }}>
        <h3>{Icons.upload} Upload Exam Results</h3>
        <p className="card-description">Upload one or more exam result images by academic year, semester, and major.</p>

        <form onSubmit={handleUpload}>
          <div className="admin-form-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 16 }}>
            <Field label="Year">
              <select value={upYear} onChange={(e) => setUpYear(e.target.value)}>
                {Object.entries(RESULT_YEAR_MAP).map(([k, label]) => (
                  <option key={k} value={k}>{label}</option>
                ))}
              </select>
            </Field>
            <Field label="Semester">
              <select value={upSemester} onChange={(e) => setUpSemester(e.target.value)}>
                {Object.entries(RESULT_SEMESTER_MAP).map(([k, label]) => (
                  <option key={k} value={k}>{label}</option>
                ))}
              </select>
            </Field>
            <Field label="Major">
              <select value={upMajor} onChange={(e) => setUpMajor(e.target.value)}>
                {RESULT_MAJORS.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </Field>
          </div>

          <div
            className={`admin-dropzone${dragOver ? ' dragover' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              style={{ display: 'none' }}
              onChange={(e) => addFiles(e.target.files)}
            />
            {files.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'hsl(var(--adm-muted-foreground))' }}>
                <p style={{ margin: '0 0 6px', fontWeight: 600 }}>Click or drag result images here</p>
                <p style={{ margin: 0, fontSize: 13 }}>PNG, JPG, WEBP up to 20 files at once</p>
              </div>
            ) : (
              <div className="admin-upload-previews" onClick={(e) => e.stopPropagation()}>
                {files.map((item, idx) => (
                  <div key={idx} className="admin-upload-item">
                    <img src={item.preview} alt={item.file.name} />
                    <button
                      type="button"
                      className="remove-btn"
                      onClick={() => removeFile(idx)}
                      aria-label="Remove file"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            {files.length > 0 && (
              <button
                type="button"
                className="btn ghost"
                onClick={() => {
                  files.forEach((f) => URL.revokeObjectURL(f.preview));
                  setFiles([]);
                }}
              >
                Clear ({files.length})
              </button>
            )}
            <button type="submit" className="btn primary" disabled={uploading}>
              {uploading ? 'Uploading…' : 'Upload Results'}
            </button>
          </div>
        </form>
      </div>

      <div className="admin-section">
        <div className="admin-section-header">
          <h2>Uploaded Results</h2>
          <div className="admin-results-filters" style={{ marginBottom: 0 }}>
            <select value={filterYear} onChange={(e) => setFilterYear(e.target.value)} aria-label="Filter year">
              <option value="">All Years</option>
              {Object.entries(RESULT_YEAR_MAP).map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </select>
            <select value={filterSemester} onChange={(e) => setFilterSemester(e.target.value)} aria-label="Filter semester">
              <option value="">All Semesters</option>
              {Object.entries(RESULT_SEMESTER_MAP).map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </select>
            <select value={filterMajor} onChange={(e) => setFilterMajor(e.target.value)} aria-label="Filter major">
              <option value="">All Majors</option>
              {RESULT_MAJORS.map((m) => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="card" style={{ textAlign: 'center', padding: 32 }}>Loading results…</div>
        ) : grouped.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 32, color: 'hsl(var(--adm-muted-foreground))' }}>
            No exam results found for the selected filters.
          </div>
        ) : (
          grouped.map(([year, majorsMap]) => (
            <div key={year} className="admin-year-group" style={{ marginTop: 24 }}>
              <h2>{RESULT_YEAR_MAP[year] || `Year ${year}`}</h2>
              {Array.from(majorsMap.entries()).map(([major, items]) => (
                <div key={major} className="admin-major-group">
                  <h3>{major}</h3>
                  <div className="admin-results-grid">
                    {items.map((r) => (
                      <div key={r.id} className="admin-result-card">
                        <a href={r.image_path} target="_blank" rel="noreferrer">
                          <img src={r.image_path} alt={`${major} ${r.year}`} />
                        </a>
                        <div className="rc-body">
                          <p className="rc-title">{RESULT_SEMESTER_MAP[r.semester] || `Semester ${r.semester}`}</p>
                          <p className="rc-meta">Uploaded {formatDate(r.uploaded_at)}</p>
                          <div className="rc-actions">
                            <button type="button" className="btn ghost" onClick={() => openEdit(r)}>
                              {Icons.pencil} Edit
                            </button>
                            <button type="button" className="btn destructive" onClick={() => handleDelete(r)}>
                              {Icons.trash} Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))
        )}
      </div>

      {editing && (
        <Modal
          title="Edit Exam Result Metadata"
          small
          onClose={() => setEditing(null)}
          footer={(
            <>
              <button type="button" className="btn ghost" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" form="edit-result-form" className="btn primary" disabled={savingEdit}>
                {savingEdit ? 'Saving…' : 'Save Changes'}
              </button>
            </>
          )}
        >
          <form id="edit-result-form" onSubmit={handleSaveEdit} style={{ display: 'grid', gap: 14 }}>
            <Field label="Year">
              <select value={editYear} onChange={(e) => setEditYear(e.target.value)}>
                {Object.entries(RESULT_YEAR_MAP).map(([k, label]) => (
                  <option key={k} value={k}>{label}</option>
                ))}
              </select>
            </Field>
            <Field label="Semester">
              <select value={editSemester} onChange={(e) => setEditSemester(e.target.value)}>
                {Object.entries(RESULT_SEMESTER_MAP).map(([k, label]) => (
                  <option key={k} value={k}>{label}</option>
                ))}
              </select>
            </Field>
            <Field label="Major">
              <select value={editMajor} onChange={(e) => setEditMajor(e.target.value)}>
                {RESULT_MAJORS.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </Field>
          </form>
        </Modal>
      )}

      {ConfirmDialog}
      {ToastWrap}
    </div>
  );
}
