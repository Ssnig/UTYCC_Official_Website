# Project Log — PERN Rewrite

## 2026-12-24 — Initial PERN rewrite (branch `feature/pern_stack_remade`)

### Backend (`backend/`)
- Scaffolded Express 4 (ESM) + `pg` Pool, `helmet`, `cors` allowlist, `cookie-parser`, `express-rate-limit`, `multer` 2.x, `bcryptjs`, `jsonwebtoken`, `nodemailer`, `dotenv`.
- `schema.sql`: full PostgreSQL port of `registration_db` — students, fathers, mothers, preferences, pre_approved_students, feedback, exam_results, activities, site_settings, stats_settings, admins, super_admins — plus NEW `registration_drafts` (server-side wizard state) and `change_log` (live-update audit) with triggers.
- Implemented all API routes (see `system_design.md`): public site/settings/stats/activities/exam-results/feedback; registration verify + 8-step draft wizard + transactional submit; admin auth (JWT httpOnly cookie), students CRUD + approve/delete with emails, results CRUD, stats, pre-approved CRUD, feedback reply (email), activities CRUD, settings + super-admin management, changes polling.
- `scripts/migrate.js` + `scripts/seed.js` (default admin `admin`/`admin123`, default settings, 3 sample pre-approved students).
- Fixed during dev: node-pg DATE→JS Date timezone shift broke DOB verification — now `to_char(dob,'YYYY-MM-DD')`.
- Verified live: health, settings, stats, admin login (cookie), students list, verify-new → draftId.
- Migrated `Admin/gallery_data.json` → `activities` table; copied `uploads_activity/*` → `backend/uploads/activities/`.

### Frontend (`frontend/`)
- Vite + React + TS + Tailwind v3 + React Router + GSAP; npm deps installed; `npm audit` clean.
- Copied `Img/`, `CSS/` → `public/`; `devTeamgame.html` → `public/dev-team-game.html` (fixed `ImgGuess`→`Img` paths).
- `vite.config.ts` proxies `/api` + `/uploads` → `:4000`.
- Core: `api/client.ts` (typed endpoints), `LanguageContext` (my/en, localStorage), `SiteHeader` (nav + lang switcher + logo-click easter egg), `SiteFooter` (bilingual, Newton's cradle), `HeroCarousel` (5s auto, dots, swipe, hover-pause), `PublicLayout` (preloader + header/footer + LogoGame), `LogoGame` (canvas catch-the-logo easter egg).
- `HomePage.tsx` fully ported: announcement banner (API-driven), hero slideshow, animated stats counters, vision/mission + rotating star logos, programs grid, exam-results banner, collaboration cards, enrollment open/closed card (API-driven), back-to-top.

### Parallel page porting (subagents)
- Public pages group A: About (incl. memory game), Activity (gallery API), ExamResults, Feedback.
- Public pages group B: FAQs, Rules&Regulations, Terms, DataProtection, DevTeam.
- Majors: IST, CE, ECE, PrE, AME pages + reusable AdvantagesSlider/skill-card hover.
- Registration wizard: landing, verify-new, verify-returning, personal info, preferences, accommodation, hostel photo, documents (11), payment guide, review/submit — backed by `registration_drafts` API.
- Admin panel: login, dashboard (pending approve/delete + live polling), students (search/filter/pagination/edit/export), results upload/manage, stats, pre-approved CRUD, support replies, settings + super-admin admins, activities gallery.

### Docs
- `AGENTS.md`, `project_info.md`, `system_design.md`, `DEFECTS.md` (28 legacy defects catalogued), this log.

## Known follow-ups
- Seed admin password must be changed; configure real `SMTP_*` for emails (dry-run logs otherwise).
- `devTeamgame.html` missing ~15 sprite assets (pre-existing).
- Production deploy: build frontend, serve `dist/` via Express or CDN, set env vars, run migrate+seed on target DB.

## 2026-12-24 — Legacy cleanup, asset migration & Git sync
- Configured `http.sslBackend = openssl` and fixed upstream tracking on `feature/pern_stack_remade` → `origin/feature/pern_stack_remade`.
- Verified `frontend/public/Img/` (133 files) and `frontend/public/CSS/` (15 files) already contain all static assets.
- Moved legacy runtime uploads into `backend/uploads/`: `uploads_activity/` (32) → `activities/`, `uploadResults/` (75) → `results/`, `payment_receipt/` (2) → `receipts/`, `uploads/` (9) → `photos/`.
- Removed legacy PHP/HTML/CSS/JS/Backup directories and scratch files (`verify_about.py`, `fix_about.py`, `tmp_lang_lines.txt`, `.DS_Store`) from repo root.
- Updated `AGENTS.md` and `project_info.md` to reflect the PERN-only layout.

## 2026-12-25 — Security Audit Remediation (branch `rock-security`)
- **Uploads & XSS (#1, #2, #6, #7)**:
  - Fixed `deleteUpload()` subdir path resolution & path-traversal checks.
  - Added magic-byte verification (`file-type`), blocked executable extensions (`.html`, `.svg`, `.js`, `.xml`, etc.), mapped verified MIME types to server-owned extensions, added `X-Content-Type-Options: nosniff`, sandboxed CSP, `Content-Disposition: attachment` for non-images, and added SPA CSP + SRI + security headers.
  - Replaced public `express.static('/uploads')` with authenticated streaming route (`backend/src/routes/uploads.js`): PII (`photos`, `documents`, `receipts`) requires admin auth or cookie-bound draft ownership; public media (`activities`, `results`) remains readable with safe headers.
  - Prevented upload DoS: validate draft existence/ownership before multer, added per-preset multer limits (`files`, `fields`, `fieldSize`, `maxCount: 1`), upload storage quota, draft rate limits, replaced-file deletion, and hourly expired-draft cleanup.
- **Auth, CSRF & Sessions (#3, #4, #5, #11, #12)**:
  - Enforced production fail-fast for `JWT_SECRET`, `DRAFT_TOKEN_SECRET`, and `DATABASE_URL`; pinned JWT `HS256`; verified `super_admins` from DB per request; added `admins.token_version` for immediate session revocation on logout, password change, or role change.
  - Removed hardcoded `admin123` seed password (env-configured or random dev password; sample seed data gated to non-production) and added `POST /api/admin/auth/change-password` + Admin Settings UI.
  - Mitigated CSRF with `SameSite=Lax` default, double-submit `utycc_csrf` / `X-CSRF-Token` middleware, Origin/Referer checks, and removing `express.urlencoded` parsing.
  - Made `trust proxy` configurable (`TRUST_PROXY`, default `false`), added per-account login rate limiting, matched `clearAuthCookie` attributes, and shortened default `JWT_EXPIRES_IN` to `2h`.
- **Verification, Drafts, Email & Input Hardening (#8, #9, #10, Low)**:
  - Bound drafts to signed `httpOnly` `utycc_draft` cookie (`DRAFT_TOKEN_SECRET`) and shortened default TTL from 7 days to 24h.
  - Strengthened returning-student verification with DOB + 6-digit email OTP (`returning_verification_otps` table), per-student rate limiting, and minimal draft PII exposure.
  - HTML-escaped all interpolated values in outbound emails with plain-text fallbacks and header sanitization.
  - Validated pagination bounds (`limit` 1..200, `page` >= 1) and positive integer / UUID path params across all routes.
- **DB Migration Notes (`backend/schema.sql`)**:
  - Re-run `cd backend && npm run db:migrate` (all changes are idempotent): adds `admins.token_version INTEGER NOT NULL DEFAULT 1`, updates `registration_drafts.expires_at` default to 24 hours, and creates `returning_verification_otps`.
- **Follow-up Audit Remediation (branch `rock-security`)**:
  - Locked pre-approved and returning identity fields (`seat_no`, `student_name_mm`, `student_dob`, `student_nrc`) at both `/draft/:id/personal` and `/draft/:id/submit` and allowlisted personal form fields.
  - Added legacy default password (`admin123`) startup/login guard in production (`backend/src/utils/adminGuard.js`) and offline rotation CLI (`cd backend && npm run admin:reset-password`).
  - Removed client-controlled `data.personal.photo_url` from draft upload authorization (`backend/src/routes/uploads.js`).
  - Extended `requireCsrfProtection` to all `/api/register/*` routes and blocked `COOKIE_SAME_SITE=none` in production without explicit `ALLOW_CROSS_SITE_COOKIES=true`.
  - Added strict string type/length checks on auth/settings/feedback/register bodies and `parsePositiveIntArray()` validation on batch student approve/delete IDs.
  - Added Express production SPA serving (`SERVE_FRONTEND=true`) with full HTTP security headers (`CSP` + `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `HSTS`, `Permissions-Policy`), narrowed `index.html` CSP, and added `deploy/nginx.conf.example`.
  - Made `NODE_ENV` fail-closed (any unset/non-dev value treated as production) and rejected `TRUST_PROXY=true` in production.
  - Scrubbed `data`/`files` PII from submitted and expired drafts immediately and added configurable retention purging (`DRAFT_RETENTION_DAYS`).
