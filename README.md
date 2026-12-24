# UTYCC Official Website

Official website, student registration portal, and admin dashboard for the **University of Technology – Yatanarpon Cyber City (UTYCC)**, Myanmar.

Rebuilt on the **PERN** stack (**P**ostgreSQL, **E**xpress, **R**eact, **N**ode.js) with bilingual **Myanmar / English** (`my` / `en`) support.

---

## Tech Stack

| Layer    | Stack |
|----------|-------|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v3, React Router, GSAP |
| Backend  | Node.js (ESM), Express 4, PostgreSQL (`pg`), JWT (`httpOnly` cookies), Multer, Nodemailer, Helmet, bcryptjs |
| Database | PostgreSQL (`utycc`) |

---

## Repository Structure

```text
UTYCC_Official_Web/
├── backend/                  # Express + PostgreSQL REST API
│   ├── src/
│   │   ├── index.js          # App entry, middleware, route mounting
│   │   ├── config.js         # Environment configuration
│   │   ├── db.js             # pg Pool + transaction helper
│   │   ├── middleware/       # JWT cookie auth & multer upload presets
│   │   ├── services/         # Nodemailer email templates
│   │   ├── utils/            # Shared constants & helpers
│   │   └── routes/           # Public, registration, and admin API routes
│   ├── scripts/
│   │   ├── migrate.js        # Applies schema.sql
│   │   └── seed.js           # Seeds default settings, admin, sample data
│   ├── schema.sql            # PostgreSQL DDL
│   ├── uploads/              # Runtime uploads (gitignored)
│   └── .env.example
├── frontend/                 # Vite + React + TypeScript SPA
│   ├── public/
│   │   ├── Img/              # Static images
│   │   ├── CSS/              # Global stylesheets
│   │   └── dev-team-game.html
│   └── src/
│       ├── api/client.ts     # Typed API client (siteApi, registerApi, adminApi)
│       ├── context/          # LanguageContext (my/en i18n)
│       ├── components/       # Shared layout, header, footer, carousel, easter egg
│       ├── pages/            # Public pages & major detail pages
│       ├── register/         # Multi-step student registration wizard
│       └── admin/            # Admin panel & layout
├── AGENTS.md                 # Repo conventions & verification rules
├── project_info.md           # Feature map & architecture summary
├── system_design.md          # Detailed schema & API reference
├── project_log.md            # Running changelog
└── DEFECTS.md                # Legacy defect audit & resolution status
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18+ recommended, ESM support)
- **PostgreSQL** (running locally or accessible via `DATABASE_URL`)

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your PostgreSQL DATABASE_URL, JWT_SECRET, DRAFT_TOKEN_SECRET, and SMTP_* settings
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

The API server runs on `http://localhost:4000`.

> **Default Admin Credentials (seeded):** `admin` / `admin123` — change this immediately in production.

### 2. Frontend Setup

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server runs on `http://localhost:5173` and proxies `/api` and `/uploads` requests to `http://localhost:4000`.

---

## Scripts

### Backend (`backend/`)
| Command | Description |
|---------|-------------|
| `npm run dev` | Start API server with file watching (`node --watch src/index.js`) |
| `npm start` | Start API server (`node src/index.js`) |
| `npm run db:migrate` | Apply `schema.sql` to PostgreSQL |
| `npm run db:seed` | Seed default site settings, stats, sample data, and admin user |

### Frontend (`frontend/`)
| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite development server (`:5173`) |
| `npm run build` | Run `tsc -b` type-check and build production bundle to `dist/` |
| `npm run lint` | Run `oxlint` |
| `npm run preview` | Preview the production build locally |

---

## Environment Variables (`backend/.env`)

See [`backend/.env.example`](backend/.env.example) for the full template:

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Backend HTTP port | `4000` |
| `NODE_ENV` | `development` or `production` | `development` |
| `CLIENT_URL` | Allowed frontend origin | `http://localhost:5173` |
| `DATABASE_URL` | PostgreSQL connection string | `postgres://postgres:root@localhost:5432/utycc` |
| `JWT_SECRET` | Secret for admin JWT cookies | — |
| `JWT_EXPIRES_IN` | Admin session lifetime | `8h` |
| `DRAFT_TOKEN_SECRET` | Secret for registration draft tokens | — |
| `CORS_ORIGINS` | Comma-separated CORS allowlist | `http://localhost:5173` |
| `MAX_FILE_SIZE` | Max upload size in bytes | `5242880` (5 MB) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | SMTP config (leave blank to log emails to console) | — |

---

## Documentation

- [Project Info & Feature Map](project_info.md)
- [System Design & API Reference](system_design.md)
- [Project Log](project_log.md)
- [Defect Audit](DEFECTS.md)
