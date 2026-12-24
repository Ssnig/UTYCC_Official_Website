# UTYCC Official Website — Project Information

## Overview
Official website of the **University of Technology - Yatanarpon Cyber City (UTYCC)**,
Myanmar. Public marketing site + student registration system + admin panel.

- **Legacy version**: PHP + MySQL (`registration_db`), multi-page app — kept at repo root for reference.
- **Current version**: PERN stack — **P**ostgreSQL + **E**xpress + **R**eact + **N**ode.js — in `backend/` and `frontend/`.

## Repository layout

```
UTYCC_Official_Web/
├── backend/                  # Express + PostgreSQL API (Node.js ESM)
│   ├── src/
│   │   ├── index.js          # app entry, middleware, route mounting
│   │   ├── config.js         # env config
│   │   ├── db.js             # pg Pool + transaction helper
│   │   ├── middleware/       # auth.js (JWT cookie), upload.js (multer)
│   │   ├── services/email.js # nodemailer templates
│   │   ├── utils/helpers.js  # constants (majors, NRC, doc fields)
│   │   └── routes/           # site, register, students, results, stats,
│   │                         # preapproved, feedback(Admin), activities,
│   │                         # settings, changes, adminAuth
│   ├── scripts/migrate.js    # applies schema.sql
│   ├── scripts/seed.js       # default settings + admin + sample data
│   ├── schema.sql            # PostgreSQL DDL
│   ├── uploads/              # runtime uploads (gitignored)
│   └── .env.example
├── frontend/                 # Vite + React + TypeScript + Tailwind
│   ├── public/Img|CSS/       # assets copied from legacy site
│   ├── public/dev-team-game.html
│   └── src/
│       ├── api/client.ts     # typed API client (siteApi/registerApi/adminApi)
│       ├── context/LanguageContext.tsx  # my/en i18n (localStorage)
│       ├── components/       # SiteHeader, SiteFooter, HeroCarousel,
│       │                     # PublicLayout, LogoGame (easter egg)
│       ├── pages/            # public pages + majors/
│       ├── register/         # multi-step registration wizard
│       └── admin/            # admin panel pages + AdminLayout
├── Img/ CSS/ JS/ Majors/ Rform/ Admin/ partial/   # LEGACY PHP (reference only)
├── AGENTS.md  project_info.md  system_design.md  project_log.md  DEFECTS.md
```

## Tech stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS v3, React Router, GSAP |
| Backend  | Node.js, Express 4, PostgreSQL (`pg`), JWT (httpOnly cookie), multer, nodemailer, bcryptjs |
| DB       | PostgreSQL 16+ (`utycc` database) |
| i18n     | Myanmar/English toggle, `localStorage.language`, per-page dictionaries |

## Commands

```bash
# Backend
cd backend
cp .env.example .env          # configure DATABASE_URL, JWT_SECRET, SMTP_*
npm install
npm run db:migrate            # create schema
npm run db:seed               # default settings + admin (admin/admin123 — CHANGE IT)
npm run dev                   # http://localhost:4000

# Frontend
cd frontend
npm install
npm run dev                   # http://localhost:5173 (proxies /api & /uploads → :4000)
npm run build                 # production build → dist/
```

Default admin login: `admin` / `admin123` (seeded; change immediately).

## Feature map (legacy → new)

| Legacy (PHP)                     | New (PERN)                                   |
|----------------------------------|----------------------------------------------|
| `index.php`                      | `frontend/src/pages/HomePage.tsx` → `/`      |
| `about.php`                      | `AboutPage.tsx` → `/about`                   |
| `activity.php` + `activity_api`  | `ActivityPage.tsx` → `/activity`, `GET /api/activities` |
| `FAQs.php`                       | `FaqsPage.tsx` → `/faqs`                     |
| `paymentGuide.php`               | `register/PaymentGuidePage.tsx`              |
| `randr.php`, `terms.php`, `data_protection.php` | `/randr`, `/terms`, `/data-protection` |
| `devTeam.php`, `devTeamgame.html`| `/dev-team`, `/dev-team-game.html` (static)  |
| `Rform/examResults.php`          | `ExamResultsPage.tsx` → `/exam-results`      |
| `Rform/feedback.php`             | `FeedbackPage.tsx` → `/feedback`             |
| `Rform/Verify_new.php` etc.      | `register/*` wizard → `/register/*`          |
| `Admin/*.php`                    | `admin/*` → `/admin/*`                       |
| PHP sessions (form state)        | `registration_drafts` table + UUID token     |
| `gallery_data.json`              | `activities` table                           |
| `check_update.php` polling       | `GET /api/admin/changes` + `change_log`      |
| PHPMailer (hardcoded creds)      | nodemailer + env vars                        |
