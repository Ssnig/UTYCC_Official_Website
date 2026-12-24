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
