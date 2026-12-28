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

## 2026-12-25 — Backend hardening & contract alignment (branch `harden-backend`)
### Schema & migration notes (`backend/schema.sql`)
- Added `students.hostel_photo_url TEXT` (with idempotent `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`).
- Converted `students.updated_at`, `registration_drafts.expires_at`, `registration_drafts.created_at`, and `registration_drafts.updated_at` to `TIMESTAMPTZ` (with idempotent `ALTER TABLE ... ALTER COLUMN ... TYPE TIMESTAMPTZ USING ... AT TIME ZONE 'UTC'`).
- Added `chk_students_payment_status` CHECK constraint allowing `('pending', 'submitted', 'paid', 'rejected')`.
- Added `WHEN (OLD.* IS DISTINCT FROM NEW.*)` guard on `trg_students_updated_at`.
- Re-running `npm run db:migrate` safely upgrades existing databases in place.

### Security & backend hardening
- Added `zod` and `file-type` in `backend/package.json`.
- Fail-fast env validation in `config.js` in production (`DATABASE_URL`, `JWT_SECRET` ≥ 32 chars).
- Guarded sample `pre_approved_students` inserts in `scripts/seed.js` behind `NODE_ENV !== 'production'`.
- Hardened all routes with Zod validation, UUID/ID checks, rate limits on draft/upload/submit endpoints, `requireEnrollmentOpen` enforcement, `requireValidDraft` BEFORE `multer`, allowlisted personal fields, transactional draft locking + `is_applying` tracking, whitespace-insensitive returning NRC matching, `'Fifth Year'` support, cleaned `RACES`, preserved unprovided parent fields on student edit, pending-only rejection emails on delete, auto-promotion of `submitted` → `paid` on approval, and hourly `.unref()` cleanup for expired drafts + old `change_log` rows.
- Frontend contract alignment in `PersonalInfoPage.tsx`, `ReviewPage.tsx`, `admin/types.ts`, `DashboardPage.tsx`, `StudentsPage.tsx`, and `api/client.ts`.

## 2026-12-25 — Full Security Audit Remediation & Integration (branch `rock-security`)
- Merged `origin/harden-backend` and layered full security-audit remediations on top:
  - **Uploads & XSS**: `.tmp` upload staging + `file-type` magic-byte rename to server-mapped extensions, blocked executable extensions, authenticated streaming route (`backend/src/routes/uploads.js`) with `nosniff`, `CSP: default-src 'none'; sandbox`, `Content-Disposition: attachment` for PDFs, `deleteUpload()` traversal fix, per-preset multer limits (`maxCount: 1`), and 2 GB storage quota.
  - **Auth, Sessions & Legacy Guard**: Fail-closed `NODE_ENV`, pinned JWT `HS256`, `admins.token_version` revocation on logout/password/role change, `2h` default JWT lifetime, removed hardcoded `admin123` seed password, added production legacy-password startup/login guard (`backend/src/utils/adminGuard.js`), offline `npm run admin:reset-password` CLI, and Change Password UI in `SettingsPage.tsx`.
  - **CSRF & Registration Hardening**: `SameSite=Lax` default (prod blocks `none` without explicit opt-in), removed `express.urlencoded()`, double-submit `utycc_csrf` / `X-CSRF-Token` + Origin checks on both `/api/admin/*` and `/api/register/*`, signed `httpOnly` `utycc_draft` cookie (`DRAFT_TOKEN_SECRET`, 24h TTL), pre-approved & returning identity lock at `/personal` and `/submit`, returning-student DOB + 6-digit email OTP (`returning_verification_otps`), and immediate PII scrubbing on submitted/expired drafts (`DRAFT_RETENTION_DAYS`).
  - **Infrastructure & Frontend**: Configurable `TRUST_PROXY` (blocks `true` in prod), per-account login rate limiting, HTML-escaped emails with plain-text fallbacks, split dev/prod CSP + Font Awesome SRI, Express `SERVE_FRONTEND` + `deploy/nginx.conf.example`, and dark-mode contrast fix on `/admin/login`.
- **Combined DB Migration Notes (`backend/schema.sql`)**:
  - Re-run `cd backend && npm run db:migrate` (all statements idempotent): applies `students.hostel_photo_url`, `TIMESTAMPTZ` upgrades, `chk_students_payment_status`, `admins.token_version`, 24h `registration_drafts.expires_at` default, and `returning_verification_otps`.

## 2026-12-28 — Local scan fixes & legacy MySQL data migration
- Installed missing deps after upstream pull (`file-type`, `zod`, `mysql2`); `npm audit` clean.
- Re-ran `db:migrate` locally — applied all new idempotent ALTERs.
- Generated strong `JWT_SECRET` + `DRAFT_TOKEN_SECRET` (48-byte random) into `backend/.env` — placeholder warnings resolved.
- Rotated admin password via `npm run admin:reset-password` (random generated, all sessions revoked via `token_version`).
- Repaired mojibake in `activities` row (earlier psql insert had mangled Myanmar text).
- **Found legacy MySQL `registration_db` live on :3306** and wrote `backend/scripts/migrate-from-mysql.js` (`MYSQL_URL` env, default `mysql://root:root@127.0.0.1:3306/registration_db`). Migrated: 1 student (+fathers/mothers, `student_id=157` preserved, file paths rewritten to `/uploads/<sub>/`), 4 pre-approved (seed rows kept on conflict — live MySQL copy contains `?` mojibake), 1 feedback, 1 exam_result (`../uploadResults/…` → `/uploads/results/…`, major `ist`→`IST`), site_settings (announcement now `enabled` with real text), stats_settings, 7 admins (IDs + bcrypt hashes preserved) + super_admin mapping.
- Note: legacy upload *files* are not in this repo (PHP dirs removed upstream) — copy from production backup into `backend/uploads/{photos,documents,receipts,results,activities}/` when available; DB paths already point at the new locations.
- Verified: backend :4000 healthy, frontend :5173 dev server running, `/api` proxy OK, `npm run build` + `tsc --noEmit` clean.
