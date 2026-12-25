import express from 'express';
import multer from 'multer';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { enforceLegacyAdminGuard } from './utils/adminGuard.js';
import { ensureCsrfCookie, requireCsrfProtection } from './middleware/csrf.js';
import uploadsRoutes from './routes/uploads.js';

import siteRoutes from './routes/site.js';
import registerRoutes, { startDraftCleanupScheduler } from './routes/register.js';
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

app.set('trust proxy', config.trustProxy);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin: config.corsOrigins,
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// Uploaded files served through authorized streaming route (no direct static PII exposure)
const uploadRoot = config.uploadDir;
fs.mkdirSync(uploadRoot, { recursive: true });
for (const sub of ['photos', 'documents', 'receipts', 'results', 'activities']) {
  fs.mkdirSync(path.join(uploadRoot, sub), { recursive: true });
}
app.use('/uploads', uploadsRoutes);
app.use('/api/uploads', uploadsRoutes);

app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
app.get('/api/csrf-token', (req, res) => {
  const csrfToken = ensureCsrfCookie(req, res);
  res.json({ success: true, csrfToken });
});

app.use('/api', siteRoutes);
app.use('/api/register', requireCsrfProtection, registerRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin/students', requireCsrfProtection, studentsRoutes);
app.use('/api/admin/results', requireCsrfProtection, resultsRoutes);
app.use('/api/admin/stats', requireCsrfProtection, statsRoutes);
app.use('/api/admin/pre-approved', requireCsrfProtection, preapprovedRoutes);
app.use('/api/admin/feedback', requireCsrfProtection, feedbackAdminRoutes);
app.use('/api/admin/activities', requireCsrfProtection, activitiesAdminRoutes);
app.use('/api/admin/settings', requireCsrfProtection, settingsRoutes);
app.use('/api/admin/changes', requireCsrfProtection, changesRoutes);

// 404 for unknown API routes
app.use('/api', (_req, res) => res.status(404).json({ success: false, error: 'Not found' }));

// Optional production SPA serving with strict HTTP security headers (SERVE_FRONTEND=true)
if (config.serveFrontend) {
  const spaIndex = path.join(config.frontendDistDir, 'index.html');
  if (fs.existsSync(spaIndex)) {
    const spaCsp = [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com",
      "font-src 'self' data: https://fonts.gstatic.com https://cdnjs.cloudflare.com",
      "img-src 'self' data: blob: https://flagcdn.com https://placehold.co",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join('; ');

    const applySpaSecurityHeaders = (res) => {
      res.setHeader('Content-Security-Policy', spaCsp);
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
      res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
      if (config.isProd) {
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
      }
    };

    app.use(express.static(config.frontendDistDir, {
      index: false,
      maxAge: '7d',
      setHeaders: (res) => applySpaSecurityHeaders(res),
    }));

    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
      applySpaSecurityHeaders(res);
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(spaIndex);
    });
  } else {
    console.warn(`[backend] SERVE_FRONTEND=true but ${spaIndex} does not exist. Run "cd frontend && npm run build".`);
  }
}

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
    return res.status(400).json({ success: false, error: 'Invalid input syntax' });
  }
  console.error('[error]', err);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

app.listen(config.port, () => {
  console.log(`[backend] UTYCC API listening on http://localhost:${config.port}`);
  console.log(`[backend] env: ${config.nodeEnv} | uploads: ${uploadRoot}`);
  startDraftCleanupScheduler();
  enforceLegacyAdminGuard().catch((err) => {
    console.error('[security] Legacy admin check failed:', err.message);
  });
});
