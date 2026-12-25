import 'dotenv/config';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const rawNodeEnv = (process.env.NODE_ENV || '').trim();
const isDevOrTest = rawNodeEnv === 'development' || rawNodeEnv === 'test';
// Fail closed: any unset or unrecognized NODE_ENV is treated as production/strict mode.
const isProd = !isDevOrTest;
const nodeEnv = rawNodeEnv || 'production';

if (!rawNodeEnv) {
  console.warn('[config] WARNING: NODE_ENV is not set — defaulting to strict production mode.');
}

const PLACEHOLDER_RE = /change-me|dev-only|example|default|secret-here/i;

function resolveSecret(envName) {
  const val = (process.env[envName] || '').trim();
  const isWeak = !val || val.length < 32 || PLACEHOLDER_RE.test(val);
  if (isProd && isWeak) {
    throw new Error(`[config] FATAL: ${envName} must be set to a strong random secret (>= 32 chars) in production.`);
  }
  if (!val) {
    console.warn(`[config] WARNING: ${envName} is not set — generating an ephemeral per-boot secret for ${nodeEnv}.`);
    return crypto.randomBytes(32).toString('hex');
  }
  if (isWeak) {
    console.warn(`[config] WARNING: ${envName} looks weak or placeholder; set a >= 32-char random value before deploying.`);
  }
  return val;
}

function resolveDatabaseUrl() {
  const val = (process.env.DATABASE_URL || '').trim();
  if (!val) {
    if (isProd) {
      throw new Error('[config] FATAL: DATABASE_URL is required in production.');
    }
    throw new Error('[config] DATABASE_URL is not configured. Copy backend/.env.example to backend/.env and set DATABASE_URL.');
  }
  return val;
}

function resolveSameSite() {
  const raw = (process.env.COOKIE_SAME_SITE || 'lax').trim().toLowerCase();
  if (raw === 'none') {
    if (isProd && process.env.ALLOW_CROSS_SITE_COOKIES !== 'true') {
      throw new Error(
        '[config] FATAL: COOKIE_SAME_SITE=none is blocked in production by default. '
        + 'Use lax/strict, or set ALLOW_CROSS_SITE_COOKIES=true only if API and SPA are genuinely cross-site.'
      );
    }
    return 'none';
  }
  if (raw === 'strict' || raw === 'lax') return raw;
  return 'lax';
}

function resolveTrustProxy() {
  const raw = (process.env.TRUST_PROXY || '').trim();
  if (!raw || raw.toLowerCase() === 'false' || raw === '0') return false;
  if (raw.toLowerCase() === 'true') {
    if (isProd) {
      throw new Error(
        '[config] FATAL: TRUST_PROXY=true is disallowed in production because it trusts arbitrary X-Forwarded-For headers. '
        + 'Use TRUST_PROXY=false, a hop count (e.g. 1), "loopback", or explicit proxy IP/CIDR.'
      );
    }
    console.warn('[config] WARNING: TRUST_PROXY=true trusts arbitrary X-Forwarded-For headers; never use in production.');
    return true;
  }
  if (/^\d+$/.test(raw)) return parseInt(raw, 10);
  return raw; // e.g., 'loopback', CIDR, or proxy IP list
}

function parseDurationMs(expr, fallbackMs) {
  const m = String(expr || '').trim().match(/^(\d+)\s*(ms|s|m|h|d)$/i);
  if (!m) return fallbackMs;
  const n = parseInt(m[1], 10);
  const unit = m[2].toLowerCase();
  const mult = { ms: 1, s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[unit];
  return n * mult;
}

const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '2h';

export const config = {
  port: parseInt(process.env.PORT || '4000', 10),
  nodeEnv,
  isProd,
  trustProxy: resolveTrustProxy(),
  cookieSameSite: resolveSameSite(),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  corsOrigins: (process.env.CORS_ORIGINS || process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',').map(s => s.trim()).filter(Boolean),
  databaseUrl: resolveDatabaseUrl(),
  jwtSecret: resolveSecret('JWT_SECRET'),
  jwtExpiresIn,
  jwtMaxAgeMs: parseDurationMs(jwtExpiresIn, 2 * 60 * 60 * 1000),
  draftTokenSecret: resolveSecret('DRAFT_TOKEN_SECRET'),
  draftTtlHours: Math.max(1, Math.min(parseInt(process.env.DRAFT_TTL_HOURS || '24', 10) || 24, 168)),
  draftRetentionDays: Math.max(1, Math.min(parseInt(process.env.DRAFT_RETENTION_DAYS || '7', 10) || 7, 90)),
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880', 10),
  maxUploadStorageBytes: parseInt(process.env.MAX_UPLOAD_STORAGE_BYTES || String(2 * 1024 * 1024 * 1024), 10),
  uploadDir: process.env.UPLOAD_DIR || fileURLToPath(new URL('../uploads/', import.meta.url)),
  serveFrontend: process.env.SERVE_FRONTEND === 'true',
  frontendDistDir: process.env.FRONTEND_DIST_DIR || fileURLToPath(new URL('../../frontend/dist/', import.meta.url)),
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: parseInt(process.env.SMTP_PORT || '465', 10),
    secure: process.env.SMTP_SECURE !== 'false',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'UTYCC <no-reply@utycc.site>',
  },
};
