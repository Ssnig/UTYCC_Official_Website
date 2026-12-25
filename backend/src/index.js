import express from 'express';
import multer from 'multer';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { config } from './config.js';
import { query } from './db.js';
import { verifyAdminFromRequest, getDraftCookie } from './middleware/auth.js';
import { deleteUpload } from './middleware/upload.js';

import siteRoutes from './routes/site.js';
import registerRoutes from './routes/register.js';
import feedbackRoutes from './routes/feedback.js';
import adminAuthRoutes from './routes/adminAuth.js';
import studentsRoutes from './routes/students.js';
import resultsRoutes from './routes/results.js';
import statsRoutes from './routes/stats.js';
import preapprovedRoutes from './routes/preapproved.js';
import feedbackAdminRoutes from './routes/feedbackAdmin.js';
import activitiesAdminRoutes from './routes/activitiesAdmin.js';
import settingsRoutes from './routes/settings.js';
import changesRoutes from './routes/changes.js';

const app = express();

app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin: config.corsOrigins,
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

// Upload directories
const uploadRoot = config.uploadDir;
fs.mkdirSync(uploadRoot, { recursive: true });
for (const sub of ['photos', 'documents', 'receipts', 'results', 'activities']) {
  fs.mkdirSync(path.join(uploadRoot, sub), { recursive: true });
}

// Public upload buckets (exam results and campus activities)
const publicStaticOpts = {
  maxAge: '7d',
  fallthrough: false,
  setHeaders: (res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
  },
};
app.use('/uploads/results', express.static(path.join(uploadRoot, 'results'), publicStaticOpts));
app.use('/uploads/activities', express.static(path.join(uploadRoot, 'activities'), publicStaticOpts));

// Private upload buckets (student PII: photos, documents, receipts)
// Accessible only to authenticated admins OR the owner of an active registration draft cookie
function requirePrivateFileAccess(bucket) {
  return async (req, res, next) => {
    try {
      const rawRel = decodeURIComponent(req.path || '');
      const fileName = path.basename(rawRel);
      if (!fileName || rawRel !== `/${fileName}` || rawRel.includes('..')) {
        return res.status(400).json({ success: false, error: 'Invalid file path' });
      }
      const expectedPath = `/uploads/${bucket}/${fileName}`;

      // 1) Admin access
      const admin = await verifyAdminFromRequest(req);
      if (admin) return next();

      // 2) Draft owner access via httpOnly cookie
      const draftId = getDraftCookie(req);
      if (draftId) {
        const { rows } = await query(
          "SELECT data, files FROM registration_drafts WHERE id = $1 AND status = 'in_progress' AND expires_at > now()",
          [draftId]
        );
        if (rows.length) {
          const allowed = new Set([
            ...Object.values(rows[0].files || {}),
            rows[0].data?.student?.photo_url,
          ].filter(Boolean));
          if (allowed.has(expectedPath)) return next();
        }
      }

      return res.status(401).json({ success: false, error: 'Authentication required' });
    } catch {
      return res.status(400).json({ success: false, error: 'Invalid file path' });
    }
  };
}

const privateStaticOpts = {
  maxAge: 0,
  etag: false,
  fallthrough: false,
  setHeaders: (res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, no-store');
  },
};
for (const bucket of ['photos', 'documents', 'receipts']) {
  app.use(
    `/uploads/${bucket}`,
    requirePrivateFileAccess(bucket),
    express.static(path.join(uploadRoot, bucket), privateStaticOpts)
  );
}

// Block any other direct access under /uploads
app.use('/uploads', (_req, res) => res.status(404).json({ success: false, error: 'Not found' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

app.use('/api', siteRoutes);
app.use('/api/register', registerRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin/students', studentsRoutes);
app.use('/api/admin/results', resultsRoutes);
app.use('/api/admin/stats', statsRoutes);
app.use('/api/admin/pre-approved', preapprovedRoutes);
app.use('/api/admin/feedback', feedbackAdminRoutes);
app.use('/api/admin/activities', activitiesAdminRoutes);
app.use('/api/admin/settings', settingsRoutes);
app.use('/api/admin/changes', changesRoutes);

// 404 for unknown API routes
app.use('/api', (_req, res) => res.status(404).json({ success: false, error: 'Not found' }));

// Central error handler — never leak internals
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError || err?.name === 'MulterError') {
    const msg = err.code === 'LIMIT_FILE_SIZE' ? 'File too large (max 5MB)' : err.message;
    return res.status(400).json({ success: false, error: msg });
  }
  if (err?.message?.startsWith('Unsupported file type')) {
    return res.status(400).json({ success: false, error: err.message });
  }
  if (err?.status === 404 || err?.statusCode === 404) {
    return res.status(404).json({ success: false, error: 'Not found' });
  }
  if (err?.code === '22P02') {
    return res.status(400).json({ success: false, error: 'Invalid input format' });
  }
  console.error('[error]', err);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

// Periodic cleanup for expired registration drafts (and their files) + old change_log rows
async function runCleanup() {
  try {
    const { rows: expired } = await query(
      "DELETE FROM registration_drafts WHERE status = 'in_progress' AND expires_at <= now() RETURNING files"
    );
    for (const row of expired) {
      for (const p of Object.values(row.files || {})) {
        deleteUpload(p);
      }
    }
    const { rowCount: prunedLogs } = await query(
      "DELETE FROM change_log WHERE created_at < now() - INTERVAL '30 days'"
    );
    if (expired.length || prunedLogs) {
      console.log(`[cleanup] removed ${expired.length} expired draft(s) and ${prunedLogs} old change_log row(s)`);
    }
  } catch (err) {
    console.error('[cleanup] failed:', err.message);
  }
}

const cleanupInterval = setInterval(runCleanup, 60 * 60 * 1000);
cleanupInterval.unref();

app.listen(config.port, () => {
  console.log(`[backend] UTYCC API listening on http://localhost:${config.port}`);
  console.log(`[backend] env: ${config.nodeEnv} | uploads: ${uploadRoot}`);
});
