# AGENTS.md — Working in this repo

## What this is
PERN-stack rewrite of the UTYCC official website (legacy PHP+MySQL at repo root is **reference only — do not extend it**). Active code lives in `backend/` (Express + PostgreSQL) and `frontend/` (Vite + React + TS + Tailwind).

## Layout
- `backend/` — Node ESM Express API. Entry `src/index.js`. Routes in `src/routes/`. Schema `schema.sql`, scripts `scripts/migrate.js` + `scripts/seed.js`.
- `frontend/` — React SPA. `src/api/client.ts` is the ONLY way to call the API. `src/context/LanguageContext.tsx` provides `useLanguage()` → `{lang,setLang,t}` for my/en text. Shared UI in `src/components/` (SiteHeader, SiteFooter, HeroCarousel, PublicLayout, LogoGame). Pages in `src/pages/`, wizard in `src/register/`, admin in `src/admin/`.
- Assets: `frontend/public/Img`, `frontend/public/CSS` (all legacy CSS globally linked in `index.html` — add new CSS there or import in the page).

## Commands
```bash
cd backend && npm run dev          # API :4000 (needs .env — see .env.example)
cd backend && npm run db:migrate && npm run db:seed
cd frontend && npm run dev         # SPA :5173 (proxies /api,/uploads → :4000)
cd frontend && npm run build       # tsc + vite build — MUST pass before commit
```

## Conventions
- **TypeScript strict-ish**: no `any` leaks, handle `ApiError` (`.status`, `.data.errors`, `.data.error`).
- **i18n**: every user-facing string needs `{my, en}` entries in a page-level `DICT` + `t()`. Preserve Myanmar text EXACTLY when porting.
- **Styling**: Tailwind utility classes copied verbatim from legacy PHP; custom CSS already global. `className` not `class`; custom props need `as React.CSSProperties`.
- **Routing**: React Router; public pages under `PublicLayout` (header/footer automatic). Admin under `AdminLayout` (auth guard). Never nest SiteHeader inside a page.
- **API**: extend `client.ts` (`siteApi`/`registerApi`/`adminApi`) rather than raw fetch. multipart → `FormData`.
- **Backend**: routes export `asyncHandler`-wrapped handlers; auth via `requireAdmin`/`requireSuperAdmin`; uploads via multer presets in `middleware/upload.js`; DB via `query()`/`withTransaction()`; secrets ONLY via `.env`.
- **Commits**: conventional-ish messages; don't commit `.env`, `node_modules`, `uploads/`.

## Verification
- `cd frontend && npm run build` (tsc) must be clean.
- `cd backend && node --check src/index.js` and smoke-test endpoints with curl.
- DB changes → update `backend/schema.sql` AND provide migration notes in `project_log.md`.

## Docs
- `project_info.md` — feature map & commands
- `system_design.md` — architecture, schema, API reference
- `project_log.md` — running changelog (append entries)
- `DEFECTS.md` — legacy defect audit & resolution status
