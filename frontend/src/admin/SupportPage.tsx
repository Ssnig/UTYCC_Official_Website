import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { adminApi, ApiError } from '../api/client';
import type { FeedbackItem } from './types';
import { formatDateTime } from './types';
import { Field, Icons, Modal, useConfirm, useToasts } from './ui';

export default function SupportPage() {
  const { showToast, ToastWrap } = useToasts();
  const { ask, ConfirmDialog } = useConfirm();

  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [expandedIds, setExpandedIds] = useState<number[]>([]);

  const [replyingTo, setReplyingTo] = useState<FeedbackItem | null>(null);
  const [emailSubject, setEmailSubject] = useState('Reply from UTYCC Support');
  const [replyMessage, setReplyMessage] = useState('');
  const [sending, setSending] = useState(false);

  const loadFeedback = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.feedback(q.trim() || undefined);
      setItems(res.feedback || []);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load feedback', 'error');
    } finally {
      setLoading(false);
    }
  }, [q, showToast]);

  useEffect(() => {
    const t = setTimeout(() => {
      loadFeedback();
    }, 200);
    return () => clearTimeout(t);
  }, [loadFeedback]);

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const openReply = (fb: FeedbackItem) => {
    setReplyingTo(fb);
    setEmailSubject('Reply from UTYCC Support');
    setReplyMessage(fb.reply_message || '');
  };

  const handleSendReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!replyingTo) return;
    if (!replyMessage.trim()) {
      showToast('Reply message is required.', 'warning');
      return;
    }
    setSending(true);
    try {
      await adminApi.replyFeedback(replyingTo.feedback_id, {
        email_subject: emailSubject.trim() || 'Reply from UTYCC Support',
        reply_message: replyMessage.trim(),
      });
      showToast('Reply email sent successfully.', 'success');
      setReplyingTo(null);
      await loadFeedback();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to send reply', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (fb: FeedbackItem) => {
    const ok = await ask(
      'Delete Feedback',
      `Delete feedback from "${fb.student_name || fb.student_email || 'Anonymous'}"?`,
      'destructive'
    );
    if (!ok) return;
    try {
      await adminApi.deleteFeedback(fb.feedback_id);
      showToast('Feedback deleted.', 'success');
      await loadFeedback();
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
              placeholder="Search feedback by name, email, or message…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <span className="admin-count">{items.length} message(s)</span>
        </div>
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: 32 }}>Loading feedback…</div>
      ) : items.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 32, color: 'hsl(var(--adm-muted-foreground))' }}>
          No feedback messages found.
        </div>
      ) : (
        <div className="admin-feedback-grid">
          {items.map((fb) => {
            const expanded = expandedIds.includes(fb.feedback_id);
            return (
              <div key={fb.feedback_id} className="admin-feedback-card">
                <div className="admin-feedback-header">
                  <div className="info">
                    <span className="name">{fb.student_name || 'Anonymous'}</span>
                    <span className="email">{fb.student_email || 'No email provided'}</span>
                  </div>
                  <div className="admin-feedback-date">
                    <div>{formatDateTime(fb.submitted_at)}</div>
                    {fb.replied_at && (
                      <span className="admin-replied-badge">Replied {formatDateTime(fb.replied_at)}</span>
                    )}
                  </div>
                </div>

                <div className="admin-feedback-body">
                  <div className={`message-text${expanded ? ' expanded' : ''}`}>{fb.message}</div>
                  {fb.message.length > 140 && (
                    <button
                      type="button"
                      className="admin-btn-link"
                      style={{ marginTop: 6 }}
                      onClick={() => toggleExpand(fb.feedback_id)}
                    >
                      {expanded ? 'Show less' : 'Read more'}
                    </button>
                  )}
                  {fb.reply_message && (
                    <div style={{
                      marginTop: 12,
                      padding: 10,
                      borderRadius: 8,
                      background: 'hsl(var(--adm-muted))',
                      fontSize: 13,
                    }}>
                      <strong>Last Reply:</strong> {fb.reply_message}
                    </div>
                  )}
                </div>

                <div className="admin-feedback-actions">
                  <button
                    type="button"
                    className="btn primary"
                    disabled={!fb.student_email}
                    onClick={() => openReply(fb)}
                  >
                    Reply via Email
                  </button>
                  <div className="actions-right">
                    <button
                      type="button"
                      className="btn destructive icon-btn"
                      title="Delete"
                      onClick={() => handleDelete(fb)}
                    >
                      {Icons.trash}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {replyingTo && (
        <Modal
          title={`Reply to ${replyingTo.student_name || replyingTo.student_email || 'Student'}`}
          small
          onClose={() => setReplyingTo(null)}
          footer={(
            <>
              <button type="button" className="btn ghost" onClick={() => setReplyingTo(null)}>Cancel</button>
              <button type="submit" form="reply-form" className="btn primary" disabled={sending}>
                {sending ? 'Sending…' : 'Send Reply'}
              </button>
            </>
          )}
        >
          <form id="reply-form" onSubmit={handleSendReply} style={{ display: 'grid', gap: 14 }}>
            <div style={{
              padding: 12,
              borderRadius: 8,
              background: 'hsl(var(--adm-bg))',
              border: '1px solid hsl(var(--adm-border))',
              fontSize: 13,
            }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Original Message ({replyingTo.student_email}):</div>
              <div style={{ whiteSpace: 'pre-wrap' }}>{replyingTo.message}</div>
            </div>

            <Field label="Email Subject">
              <input
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                required
              />
            </Field>

            <Field label="Reply Message *">
              <textarea
                rows={5}
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                placeholder="Write your reply…"
                required
              />
            </Field>
          </form>
        </Modal>
      )}

      {ConfirmDialog}
      {ToastWrap}
    </div>
  );
}
