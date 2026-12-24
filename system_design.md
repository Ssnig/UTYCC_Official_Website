# System Design — UTYCC PERN Rewrite

## Architecture

```
┌──────────────────────────┐        ┌──────────────────────────┐
│   React SPA (Vite, :5173)│        │   Express API (:4000)    │
│  pages/ register/ admin/ │ ─────► │  routes/ middleware/     │
│  api/client.ts           │  /api  │  services/email.js       │
└──────────────────────────┘        └───────────┬──────────────┘
        │ static assets                          │ pg Pool
        ▼                                        ▼
  public/Img, public/CSS,                 ┌─────────────┐
  /uploads/* (proxied)                    │ PostgreSQL  │
                                          │  utycc DB   │
                                          └─────────────┘
```

- **Dev**: Vite proxies `/api` and `/uploads` → `localhost:4000`.
- **Prod**: serve `frontend/dist` statically from Express (or any static host + reverse proxy). Set `CLIENT_URL`/`CORS_ORIGINS` and `NODE_ENV=production`.
- **Uploads**: `backend/uploads/{photos,documents,receipts,results,activities}` served at `/uploads/*`. Multer validates MIME type + 5 MB limit.

## Authentication

### Admin
- `POST /api/admin/auth/login` → bcrypt verify → JWT (8 h) in **httpOnly cookie** `utycc_admin` (`SameSite=Lax` dev / `None;Secure` prod).
- `requireAdmin` middleware verifies JWT + checks admin still exists.
- `requireSuperAdmin` gates admin-account management.
- Roles: `admins` table + `super_admins` join table (same as legacy).

### Students (no passwords — credential verification)
- New students verified against `pre_approved_students` (sequence_no + seat_no + name + NRC + DOB, whitespace-insensitive).
- Returning students verified against `students` (name + previous seat_no + NRC).
- Success creates a row in `registration_drafts` (UUID = bearer token, 7-day expiry). All wizard state lives server-side in `data`/`files` JSONB — replaces PHP `$_SESSION`.

## Database schema (PostgreSQL)

Ported from MySQL `registration_db` — see `backend/schema.sql`.

| Table | Purpose | Key changes vs MySQL |
|---|---|---|
| `students` | Registrations (all personal+doc+payment fields) | `SERIAL` PK, `JSONB` preferences, `TIMESTAMP`, doc paths as TEXT, `updated_at` trigger |
| `fathers` / `mothers` | Parent info, `student_id UNIQUE` FK cascade | 1:1 enforced |
| `preferences` | 5 ranked major choices | `CHECK order 1..5` |
| `pre_approved_students` | Verification whitelist | +`is_applying` flag |
| `feedback` | Support messages | +`reply_message`, `replied_at` |
| `exam_results` | Result sheet images | `image_path` → `/uploads/results/...` |
| `activities` | Gallery items | **was `gallery_data.json` — now relational**; +`tag`, `activity_date`, `created_at` |
| `site_settings` / `stats_settings` | Key-value config | PK on `setting_key` |
| `admins` / `super_admins` | Admin accounts | bcrypt hashes |
| `registration_drafts` | Wizard state | **new** — `data`/`files` JSONB, `status`, `expires_at` |
| `change_log` | Audit for live updates | **new** — trigger on students INSERT/UPDATE/DELETE |

Type mapping: `INT AUTO_INCREMENT`→`SERIAL`, `JSON`→`JSONB`, `TINYINT(1)`→`SMALLINT`, `YEAR`→`INTEGER`, `TIMESTAMP`→`TIMESTAMP`.

## API surface

### Public
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | liveness |
| GET | `/api/meta` | majors, regions, races, religions, academic years |
| GET | `/api/settings` | announcement + enrollment status |
| GET | `/api/stats` | homepage counters |
| GET | `/api/activities` | public gallery |
| GET | `/api/exam-results` | `?year&semester&major` filter |
| GET | `/api/exam-results/filters` | distinct filter values |
| POST | `/api/feedback` | submit feedback (rate-limited, honeypot) |

### Registration (`/api/register`)
| Method | Path | Purpose |
|---|---|---|
| POST | `/verify-new` | verify pre-approved → `{draftId}` |
| POST | `/verify-returning` | verify existing student → `{draftId}` |
| GET | `/draft/:id` | resume draft state |
| POST | `/draft/:id/personal` | multipart: personal+parents+photo |
| POST | `/draft/:id/preferences` | 5 major choices (new only) |
| POST | `/draft/:id/accommodation` | dormitory yes/no |
| POST | `/draft/:id/hostel-photo` | hostel photo (if dormitory) |
| POST | `/draft/:id/documents` | 11 docs multipart |
| POST | `/draft/:id/payment/receipt` | KBZPay receipt upload |
| POST | `/draft/:id/payment-choice` | `paid`/`later` |
| POST | `/draft/:id/submit` | transactional insert/update |

### Admin (`/api/admin`, JWT required)
| Method | Path | Purpose |
|---|---|---|
| POST | `/auth/login` `/auth/logout` · GET `/auth/me` | session |
| GET | `/students` | list: `status,q,major,year,page,limit` |
| GET/POST/PUT | `/students[/:id]` | detail / create / update (multipart photo) |
| POST | `/students/approve` `/students/delete` | bulk actions + emails |
| GET/POST | `/results` · PUT/DELETE `/results/:id` | exam result CRUD + upload |
| GET/PUT | `/stats` | homepage counters |
| GET/POST/PUT/DELETE | `/pre-approved[/:id]` | whitelist CRUD |
| GET · POST `/:id/reply` · DELETE `/:id` | `/feedback` | support inbox |
| GET/POST/DELETE | `/activities[/:id]` | gallery CRUD |
| GET/PUT | `/settings` | announcement/enrollment |
| GET/POST/DELETE | `/settings/admins[/:id]` | super-admin account mgmt |
| GET | `/changes?since=` | live-update polling |

## Key flows

### Registration (new student)
1. `POST /verify-new` → matched against `pre_approved_students` → draft created.
2. Wizard steps write into `registration_drafts.data`/`files`; files land in `uploads/` immediately.
3. `POST /submit` → single transaction: `students` + `fathers` + `mothers` + `preferences` rows; draft → `submitted`.
4. Returning students: `verify-returning` → same wizard minus preferences step → `UPDATE students` on submit.

### Payment
- `payment-choice=later` → `payment_status='pending'`.
- Receipt upload → `payment_status='paid'`, path stored. Admin reviews manually (same as legacy).

### Live updates
`change_log` trigger records every student INSERT/UPDATE/DELETE; admin UI polls `/api/admin/changes?since=<ts>` every 15 s (replaces `check_update.php`).

## Security improvements over legacy
See `DEFECTS.md` — env-based secrets, httpOnly JWT, bcrypt, rate limiting on auth/verify/feedback, multer MIME+size validation, parameterized queries everywhere, CSRF mitigated by SameSite cookies + JSON content-type, no directory listing, generic 500s.
