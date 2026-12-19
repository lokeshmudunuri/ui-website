# Technical Architecture — Chiranjeevi Dhaba

## 1. Context & decision record

The repository started from a docs-only starter pack. It had **no application code**,
so there was no established stack to preserve. The starter suggested Next.js; the
build brief prefers React + React Router + Express + TypeScript + Supabase/PostgreSQL,
so that stack is used. The starter's brand tokens, honesty rules, booking-safety
expectations and admin scope are retained.

Why `pg` instead of the Supabase JS SDK: no Supabase project credentials are available
at build time, and we need a database we can actually run and test. The schema, SQL and
RLS policies are Supabase-compatible, and the API connects with `DATABASE_URL`
(works for local Docker Postgres and Supabase's Postgres connection string). The
service/db role is used only on the server; public Supabase roles (`anon`,
`authenticated`) are locked down by RLS. A future Supabase Auth migration only needs to
link `admin_users.user_id` to `auth.users`.

## 2. High-level diagram

```
┌─────────────────────────────┐         ┌──────────────────────────────────────┐
│ React SPA (client/)         │  /api   │ Express API (server/)                │
│ Vite build → dist/          │ ──────▶ │ helmet · cors · rate-limit · zod     │
│ React Router · Tailwind v4  │  JSON   │ JWT cookie auth · error handler      │
│ Framer Motion · lucide      │ ◀────── │                                      │
└─────────────────────────────┘         │ modules: settings · menu ·           │
   served by Express in prod            │  reservations · auth · admin ·       │
                                        │  qr · reviews(Google) · instagram    │
                                        └───────────────┬──────────────────────┘
                                                        │ pg pool (DATABASE_URL)
                                        ┌───────────────▼──────────────────────┐
                                        │ PostgreSQL 17 (Docker / Supabase)    │
                                        │ 5 tables · enum · triggers · RLS     │
                                        └──────────────────────────────────────┘
                      External (optional, server-side only):
                      Google Places API (New) · Instagram Graph API
```

## 3. Repository layout

```
chiranjeevi-dhaba/
├── AGENTS.md · README.md · .env.example · .gitignore · docker-compose.yml
├── package.json                    npm workspaces + root scripts
├── .opencode/skills/restaurant-development/SKILL.md
├── docs/                           REQUIREMENTS, TECHNICAL_ARCHITECTURE, DATABASE,
│                                   API, TESTING, DEPLOYMENT, PROJECT_STATUS
├── scripts/                        db-reset.sh, smoke helper
├── supabase/
│   ├── migrations/0001_init.sql    schema · enum · triggers · indexes · RLS
│   └── seed.sql                    demo settings + sample menu (labelled)
├── server/
│   ├── package.json · tsconfig.json · vitest.config.ts
│   └── src/
│       ├── index.ts                boot: env → pool → listen → serve client build
│       ├── app.ts                  express app factory (testable)
│       ├── config/env.ts           zod-validated env
│       ├── db/{pool,migrate,seed,create-admin}.ts
│       ├── lib/{errors,http,reference,time}.ts
│       ├── middleware/{auth,rateLimit,validate,error}.ts
│       ├── modules/
│       │   ├── settings/           public + admin settings read/write + mappers
│       │   ├── menu/               public menu, admin category/item CRUD, QR
│       │   ├── reservations/       availability engine, booking service, lookup
│       │   ├── auth/               login/logout/me/change-password
│       │   ├── admin/              stats + admin reservation management
│       │   ├── reviews/            Google Places adapter (cached)
│       │   └── instagram/          Graph API adapter (cached)
│       └── tests/                  integration tests (real Postgres)
└── client/
    ├── package.json · tsconfig.json · vite.config.ts · index.html
    ├── public/images/              illustrative placeholder photography
    └── src/
        ├── main.tsx · App.tsx · index.css (Tailwind v4 @theme)
        ├── app/router.tsx
        ├── lib/{api,types,format,constants}.ts
        ├── context/{SettingsContext,AuthContext}.tsx
        ├── components/{layout,ui,home,menu,reservations,admin}/
        └── pages/  Home · About · Menu · Reservations · Contact · NotFound
                     admin/{Login,Dashboard,Reservations,MenuManager,Settings,QrCode}
```

## 4. Request lifecycle

1. Client calls `apiFetch('/api/...')` with `credentials: 'include'`.
2. Vite dev proxies `/api` → `http://localhost:4000`; in production Express serves
   `client/dist` and falls back to `index.html` for non-API GET routes.
3. Express middleware order: trust proxy → helmet → cors → json (50kb) → cookie-parser
   → request log → rate limiters → routes → 404 → error handler.
4. Route handler validates with zod (`validate` middleware), calls service, returns
   `{ data: ... }` or throws `AppError`.
5. Error handler maps `AppError`, `ZodError`, Postgres errors (`23505`, `23503`,
   `22P02`) to a safe JSON envelope.

## 5. Reservation availability engine

Inputs: `restaurant_settings.opening_hours` (JSON per weekday, `0=Sunday..6=Saturday`,
`{ closed, open, close, break_start?, break_end? }`), `booking_rules`
(`{ slot_interval_minutes, slot_duration_minutes, seats_per_table, tables_per_slot,
min_guests, max_guests, max_advance_days, min_notice_minutes, auto_confirm? }`),
and active reservations (`status IN ('pending','confirmed')`).

Algorithm:
1. Reject dates before today (restaurant local timezone `Asia/Kolkata`) or beyond
   `max_advance_days`. Reject dates where the weekday is closed.
2. Generate slot start times between `open` and `close - slot_duration_minutes` at
   `slot_interval_minutes`, skipping any slot overlapping the break window.
3. For each slot compute `tables_used = SUM(ceil(guests / seats_per_table))` over active
   reservations at that date+slot. `tables_left = tables_per_slot - tables_used`.
4. Slot is available for a request of `guests` when
   `ceil(guests / seats_per_table) <= tables_left` and the slot is not inside the
   `min_notice_minutes` cutoff. Also reject when `guests > seats_per_table * tables_per_slot`.
5. Booking creation runs in one transaction:
   `BEGIN → pg_advisory_xact_lock(hashtext('cd:'||date||' '||slot)) → recompute tables_used
   → insert or fail 409 SLOT_UNAVAILABLE → COMMIT`.
6. Status = `pending` (or `confirmed` only if `booking_rules.auto_confirm` is true, off
   by default). Customer sees "Pending confirmation" with reference.

Admin transitions: `pending → confirmed | rejected | cancelled`; `confirmed → completed
| cancelled | no_show | rejected`; terminal states (`rejected`,`cancelled`,`completed`,
`no_show`) cannot change. Rejected/cancelled/no_show frees capacity immediately.

## 6. Authentication & sessions

- Password hashing: bcryptjs, 12 rounds.
- Login: `POST /api/admin/auth/login` → sets cookie `cd_admin` (httpOnly, SameSite=Lax,
  Secure in production, 8h). Payload `{ sub: adminId, role }`, signed HS256 with
  `JWT_SECRET`.
- `requireAdmin`: verifies JWT, loads admin by id, requires `is_active`, attaches
  `req.admin`. 401 on any failure.
- Logout clears cookie. `GET /api/admin/auth/me` returns current admin profile.
- Change password verifies current password, enforces min length 10.

## 7. QR code

`GET /api/menu/qr?format=png|svg&download=1` → `qrcode.toBuffer` (PNG, 1024px, error
correction M, margin 2, dark `#23160F`, light `#FCF7EF`) or SVG string. Destination:
`settings.public_menu_url` → `PUBLIC_SITE_URL + '/menu'` → request origin + `/menu`.
The Admin → QR page shows the resolved URL, flags localhost URLs, and offers PNG/SVG
download, print and copy-link. Editing menu data does not affect the URL.

## 8. Integrations (server-side only)

- **Google Reviews** (`modules/reviews`): `GOOGLE_MAPS_API_KEY` + `GOOGLE_PLACE_ID`
  (settings overrides env for place id). Calls Places API (New)
  `GET https://places.googleapis.com/v1/places/{placeId}` with field mask
  `displayName,rating,userRatingCount,reviews,googleMapsUri`. Normalises reviews
  (`author`, `rating`, `text`, `relativeTime`, `profilePhotoUrl`, `publishTime`),
  filters empty texts, 1h cache, 5s timeout. Returns `{ configured:false }` when
  credentials are missing or the upstream fails (with `reason`). No scraping.
- **Instagram** (`modules/instagram`): optional `INSTAGRAM_ACCESS_TOKEN` +
  `INSTAGRAM_BUSINESS_ACCOUNT_ID`; calls Graph API `/{id}/media` with
  `caption,media_url,permalink,media_type,thumbnail_url`. 15-min cache. Falls back to
  `{ configured:false }`.
- **Google Maps**: built from settings (`google_place_id` / `google_maps_url` /
  address). Links exist only when configured; the contact page shows an honest
  placeholder otherwise.
- Public `GET /api/settings/public` returns `integrations: { googleReviews,
  instagram, googleMaps }` booleans so the UI can choose real vs placeholder states.

## 9. Serving & deployment

- Production: `npm run build` → `client/dist` + `server/dist`; `npm start` runs Express
  with `NODE_ENV=production`, serving static assets + SPA fallback + API on one origin.
- Dev: `npm run dev` runs API (`tsx watch`, :4000) and Vite (:5173, proxy `/api`).
- Database: local Docker Postgres for development; Supabase project in production
  (run `supabase/migrations/0001_init.sql` in the SQL editor or `psql`), then
  `npm run db:seed` and `npm run create-admin`.
- See `docs/DEPLOYMENT.md` for the full runbook.

## 10. Cross-cutting conventions

- API responses: `{ data }` on success; `{ error: { code, message, details? } }` on
  failure. HTTP codes: 200/201, 400 validation, 401 auth, 404 missing, 409 conflict,
  429 rate limit, 500/502 server/integration.
- Money stored as `numeric(10,2)`, returned as number (INR). Dates as `YYYY-MM-DD`
  (no timezone), times as `HH:MM` 24h strings.
- Times computed in `Asia/Kolkata` regardless of server TZ.
