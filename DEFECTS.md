# Defects Found in Legacy PHP Codebase & Resolution Status

Compiled from full-codebase audit during the PERN rewrite.

## Critical

| # | Defect | Location | Severity | Status in rewrite |
|---|--------|----------|----------|-------------------|
| 1 | **Hardcoded Gmail SMTP credentials** (app password in plaintext) | `Admin/send_email.php` | Critical — account takeover | Fixed: `SMTP_*` env vars, nodemailer |
| 2 | **Empty DB password** (`$pass = ""` for root@localhost) | `Rform/db.php` | Critical | Fixed: `DATABASE_URL` env, no defaults shipped |
| 3 | **Hardcoded admin password hash** + default creds in repo | `Admin/create_hash.php` | Critical | Fixed: bcrypt hash generated at seed; forced-change note |
| 4 | **Activity gallery stored in `gallery_data.json`** — race conditions on concurrent writes, no validation, no relations | `Admin/activity_api.php` | High | Fixed: `activities` table |
| 5 | **`activities.activity_id` has no AUTO_INCREMENT** — inserts rely on undefined behavior | `Admin/gallery_data.json` schema note / db.txt | High | Fixed: `SERIAL` PK |
| 6 | **No CSRF protection** on almost all state-changing forms | all PHP forms (only `feedback.php` had a token) | High | Mitigated: cookie `SameSite`, JSON APIs, rate limits; SPA forms are same-origin |
| 7 | **Session-based multi-step form** loses state on expiry/refresh; no resume | `Rform/*.php` | High | Fixed: `registration_drafts` table, resumable via UUID, 7-day expiry |
| 8 | **No rate limiting** on login, student verification, feedback | `Admin/signin.php`, `Rform/Verify_new.php`, `verify_student.php` | High (brute force / scraping of pre-approved list) | Fixed: `express-rate-limit` on login (10/15m), verify (30/15m), feedback (10/15m) |

## Medium

| # | Defect | Location | Status |
|---|--------|----------|--------|
| 9 | MySQL `YEAR` type, `JSON` (not JSONB), `TINYINT(1)` flags — non-portable, weaker integrity | `Rform/db.txt` | Fixed: PG types + CHECK constraints |
| 10 | `fathers`/`mothers` `student_id` not UNIQUE — duplicate parent rows possible | schema | Fixed: `UNIQUE` + upsert |
| 11 | File upload validation relies on client MIME + `getimagesize` only; extension from `pathinfo` unsanitized in places | `Admin/upload.php`, `Rform/*` | Improved: multer MIME whitelist (jpeg/png/gif/webp/pdf), random filenames, 5 MB cap |
| 12 | Upload dirs created `0777`/`0775` | `Rform/data_add.php`, `Admin/api.php` | Fixed: server-controlled dir, files not executable |
| 13 | Error messages leak DB structure (`die($e->getMessage())`) | `Rform/db.php`, `final1.php` | Fixed: central error handler, generic 500 |
| 14 | No `secure`/`httponly` cookie flags possible to verify; session fixation possible | PHP session config | Fixed: httpOnly JWT cookie, `secure` in prod |
| 15 | `check_update.php` polling leaks full student rows; no auth scoping issues but heavy | `Admin/check_update.php` | Fixed: `/api/admin/changes` returns minimal fields, admin-only |
| 16 | Mobile nav links to `./exam_results.php` (nonexistent) vs desktop `Rform/examResults.php` | `index.php` mobile menu | Fixed: single `/exam-results` route |
| 17 | `devTeamgame.html` references nonexistent `./ImgGuess/dev/*` assets | `devTeamgame.html` | Fixed: path corrected to `/Img/dev/` (some sprites still missing upstream — see #21) |
| 18 | `logout.php` destroys session without checking auth; root `logout.php` redirects to `signin.php` (wrong target) | `logout.php` | Fixed: `/api/admin/auth/logout` + client redirect |
| 19 | Duplicate/unused code: `main.js`, `animation_trigger.js`, `star-layout.js`, `GSAP.js`, `matrix.css`, `main.css` empty; `JS/node_modules` committed with **no server source** (dead socket.io install) | `JS/` | Fixed: not ported; real deps via npm |
| 20 | `path_checker.php` diagnostic left in production | `Admin/path_checker.php` | Not ported |
| 21 | `devTeamgame.html` references ~15 sprite/idle images that don't exist in `Img/dev/` (e.g. `ksh_jojo_sprite.png`, `how_sprite.png`, `KPST_sprite.png`) | `devTeamgame.html` | Open — needs asset creation; game degrades gracefully |
| 22 | Footer/header markup duplicated inline on every PHP page instead of consistent partials | all pages | Fixed: `SiteHeader`/`SiteFooter`/`PublicLayout` components |
| 23 | Language switcher uses duplicate element IDs (`language-switcher`, `-desktop`, `-mobile`) | `partial/header.php` | Fixed: single React component |
| 24 | `paymentGuide.php` accepts `return_to` but session check is weak; receipt filename from unsanitized student name | `paymentGuide.php` | Fixed: draft-token scoped upload, server-generated filenames |
| 25 | Student NRC/seat_no comparison whitespace-sensitive in some queries | `Verify_new.php` | Fixed: `regexp_replace` whitespace-insensitive match both sides |
| 26 | `admins.password` VARCHAR(255) with `password_hash` — OK, but no password complexity or expiry policy | `Admin/admin_api.php` | Improved: min 8 chars enforced |
| 27 | Mixed content risks: CDN Tailwind/GSAP/FA + `placehold.co` images | all pages | Noted: Tailwind now compiled locally; FA/fonts remain CDN (acceptable); placehold.co kept for memory-game parity |
| 28 | `.DS_Store` committed; `node_modules` committed inside `JS/` | repo root | Fixed: proper `.gitignore` in new packages |

## Fixed-by-design in rewrite
- Parameterized queries everywhere (legacy already used PDO prepared statements — kept).
- Transactions for multi-table registration submit (`withTransaction`).
- Soft structure: drafts expire (`expires_at`), statuses constrained by CHECK.
- Centralized error handling; no `var_dump`/debug output.
- `helmet` security headers; CORS allowlist; JSON body limit 1 MB.
- Uploads served with `maxAge` + no directory indexing.
