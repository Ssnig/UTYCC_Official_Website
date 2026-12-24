import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { adminApi, ApiError } from '../api/client';
import type { Activity } from './types';
import { ACTIVITY_TAGS, formatDate, todayStr } from './types';
import { Field, Icons, useConfirm, useToasts } from './ui';

export default function ActivitiesPage() {
  const { showToast, ToastWrap } = useToasts();
  const { ask, ConfirmDialog } = useConfirm();

  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  const [titleEn, setTitleEn] = useState('');
  const [titleMy, setTitleMy] = useState('');
  const [descEn, setDescEn] = useState('');
  const [descMy, setDescMy] = useState('');
  const [tag, setTag] = useState('campus');
  const [activityDate, setActivityDate] = useState(todayStr());
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadActivities = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.activities();
      setActivities(res.activities || []);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load activities', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  const handleFileChange = (file: File | null) => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(file ? URL.createObjectURL(file) : null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!imageFile) {
      showToast('Please select an activity image.', 'warning');
      return;
    }
    if (!titleEn.trim() || !titleMy.trim()) {
      showToast('Both English and Myanmar titles are required.', 'warning');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', imageFile);
      fd.append('title_en', titleEn.trim());
      fd.append('title_my', titleMy.trim());
      fd.append('description_en', descEn.trim());
      fd.append('description_my', descMy.trim());
      fd.append('tag', tag);
      if (activityDate) fd.append('activity_date', activityDate);

      await adminApi.createActivity(fd);
      showToast('Activity uploaded successfully.', 'success');
      setTitleEn('');
      setTitleMy('');
      setDescEn('');
      setDescMy('');
      setTag('campus');
      setActivityDate(todayStr());
      handleFileChange(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      await loadActivities();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (act: Activity) => {
    const ok = await ask(
      'Delete Activity',
      `Delete "${act.title_en}"? This will also remove the uploaded image.`,
      'destructive'
    );
    if (!ok) return;
    try {
      await adminApi.deleteActivity(act.id);
      showToast('Activity deleted.', 'success');
      await loadActivities();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div>
      <div className="card" style={{ marginBottom: 24 }}>
        <h3><span className="icon">{Icons.activity}</span> Upload New Activity</h3>
        <p className="card-description">Publish campus news, events, and student activities to the public gallery.</p>

        <form onSubmit={handleSubmit} className="admin-form-grid">
          <Field label="Title (English) *">
            <input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} required />
          </Field>
          <Field label="Title (Myanmar) *">
            <input value={titleMy} onChange={(e) => setTitleMy(e.target.value)} required />
          </Field>
          <Field label="Description (English)">
            <textarea rows={3} value={descEn} onChange={(e) => setDescEn(e.target.value)} />
          </Field>
          <Field label="Description (Myanmar)">
            <textarea rows={3} value={descMy} onChange={(e) => setDescMy(e.target.value)} />
          </Field>
          <Field label="Tag">
            <select value={tag} onChange={(e) => setTag(e.target.value)}>
              {ACTIVITY_TAGS.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Activity Date">
            <input type="date" value={activityDate} onChange={(e) => setActivityDate(e.target.value)} />
          </Field>
          <Field label="Image *" full>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
              required
            />
            {imagePreview && (
              <div style={{ marginTop: 10 }}>
                <img
                  src={imagePreview}
                  alt="Preview"
                  style={{ maxHeight: 180, borderRadius: 8, border: '1px solid hsl(var(--adm-border))' }}
                />
              </div>
            )}
          </Field>

          <div className="full" style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn primary" disabled={uploading}>
              {uploading ? 'Uploading…' : 'Upload Activity'}
            </button>
          </div>
        </form>
      </div>

      <div className="admin-section">
        <div className="admin-section-header">
          <h2>Published Activities ({activities.length})</h2>
        </div>

        {loading ? (
          <div className="card" style={{ textAlign: 'center', padding: 32 }}>Loading activities…</div>
        ) : activities.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 32, color: 'hsl(var(--adm-muted-foreground))' }}>
            No activities uploaded yet.
          </div>
        ) : (
          <div className="admin-gallery-grid">
            {activities.map((act) => (
              <div key={act.id} className="admin-photo-card">
                <img src={act.image_url} alt={act.title_en} />
                <button
                  type="button"
                  className="btn destructive icon-btn delete-btn"
                  title="Delete Activity"
                  onClick={() => handleDelete(act)}
                >
                  {Icons.trash}
                </button>
                <div className="admin-photo-content">
                  <h3 title={act.title_en}>{act.title_en}</h3>
                  {act.title_my && <p style={{ marginBottom: 4 }}>{act.title_my}</p>}
                  <p>
                    {act.tag ? `${act.tag.toUpperCase()} • ` : ''}
                    {formatDate(act.activity_date || act.created_at)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {ConfirmDialog}
      {ToastWrap}
    </div>
  );
}
