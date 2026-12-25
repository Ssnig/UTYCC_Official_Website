import express from 'express';
import multer from 'multer';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { EXT_TO_MIME } from './middleware/upload.js';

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

const __dirname = path.dirname(fileURLToPath(import.meta.url));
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

// Uploaded files (photos, documents, receipts, results, activities)
const uploadRoot = config.uploadDir;
fs.mkdirSync(uploadRoot, { recursive: true });
for (const sub of ['photos', 'documents', 'receipts', 'results', 'activities']) {
  fs.mkdirSync(path.join(uploadRoot, sub), { recursive: true });
}
app.use('/uploads', express.static(uploadRoot, {
  maxAge: '7d',
  fallthrough: false,
  setHeaders: (res, filePath) => {
    const ext = path.extname(filePath).toLowerCase();
    const safeMime = EXT_TO_MIME[ext] || 'application/octet-stream';
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
    res.setHeader('Content-Type', safeMime);
    if (!safeMime.startsWith('image/')) {
      res.setHeader('Content-Disposition', `attachment; filename="${path.basename(filePath)}"`);
    }
  },
}));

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
  console.error('[error]', err);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

app.listen(config.port, () => {
  console.log(`[backend] UTYCC API listening on http://localhost:${config.port}`);
  console.log(`[backend] env: ${config.nodeEnv} | uploads: ${uploadRoot}`);
});
