---
name: restaurant-development
description: Build, extend and maintain the Chiranjeevi Dhaba restaurant platform (customer website, table reservations, QR digital menu, Google Reviews / Instagram integration points, and admin dashboard).
---

# Chiranjeevi Dhaba — Restaurant Development Skill

Use this skill whenever working on the Chiranjeevi Dhaba website, booking system, digital
menu, integrations, visual design or admin dashboard. Keep this file updated after every
completed task together with `docs/PROJECT_STATUS.md`.

> **Honesty rule:** Never claim a feature works unless it was implemented and tested.
> Never invent restaurant facts, ratings, reviews, photos provenance or credentials.

---

## 1. Project overview

A production-quality restaurant platform for **Chiranjeevi Dhaba**:

- **Customer website**: Home, About, Menu (QR digital menu), Reservations, Contact.
- **Table booking**: Real server-validated reservations persisted in PostgreSQL with
  availability / capacity checks, reference numbers and status tracking.
- **QR digital menu**: Mobile-first `/menu` with search, category filters, veg/non-veg
  indicators, availability status, downloadable QR code that never changes when the
  menu is edited in admin.
- **Google Reviews**: Official Google Places API (Place Details) integration behind the
  server. When credentials are missing the UI shows an explicit placeholder/CTA — never
  fake reviews or ratings.
- **Instagram**: Profile CTA + curated gallery. Optional official Instagram Graph API
  feed behind the server. If credentials are missing the section shows a clearly marked
  placeholder. No scraping.
- **Admin dashboard**: Cookie-based JWT authentication, stats, reservation management,
  menu + category CRUD, restaurant settings, QR code download/print.

### Repository origin

This repository was started from the `chiranjeevi-dhaba-codex-starter` pack (planning
docs + skill only, **no source code**). The starter's brand direction, honesty rules and
milestone logic are preserved. Its suggested Next.js stack was replaced with the stack
explicitly requested for this build (React SPA + Express API + Supabase/PostgreSQL) —
see §4.

---

## 2. Restaurant identity

- **Name**: CHIRANJEEVI DHABA (displayed as "Chiranjeevi Dhaba" in body copy, wordmark
  "CHIRANJEEVI DHABA").
- **Positioning**: Premium Modern Indian Dhaba — warm, hearty, family-friendly,
  contemporary presentation with subtle dhaba character. Food is the hero.
- **Personality**: welcoming, generous, confident, rooted, unpretentious premium.
- **Voice**: Short, sensory, human. No corporate filler, no invented legacy, awards or
  ratings.
- **Owner-supplied facts**: NONE yet. Address, phone, email, opening hours, menu/prices,
  capacity, Google Place ID / review URL, Instagram handle, logo and real photographs are
  **pending owner confirmation**. Everything currently shown is labelled sample content.

---

## 3. Design guidelines

### Colour tokens (Tailwind v4 `@theme` in `client/src/index.css`)

| Token | Hex | Use |
|---|---|---|
| `--color-espresso-950` | `#17100B` | Deepest footer / overlays |
| `--color-espresso-900` | `#23160F` | Headings, nav, dark sections |
| `--color-espresso-800` | `#33211A` | Dark surfaces / hover |
| `--color-clay-600` | `#B4471F` | Primary terracotta (buttons, highlights) |
| `--color-clay-500` | `#C8552B` | Terracotta hover / accents |
| `--color-clay-100` | `#F6E1D2` | Tender tint for tags |
| `--color-cream-50` | `#FCF7EF` | Page background |
| `--color-cream-100` | `#F7EEDF` | Alternate surfaces |
| `--color-cream-200` | `#EFE1CC` | Borders / chips |
| `--color-forest-700` | `#2C4A36` | Forest green — vegetarian mark, dark bands |
| `--color-forest-500` | `#47694F` | Secondary green |
| `--color-saffron-500` | `#D69A32` | Small accents, stars, dividers |
| `--color-ink-500` | `#6E6055` | Muted body text |

### Typography

- Display / headings: **Fraunces** (variable serif, `@fontsource-variable/fraunces`) —
  editorial, warm; italic used deliberately for accent words.
- Body / UI: **DM Sans** (`@fontsource-variable/dm-sans`).
- Utility labels: DM Sans uppercase, `tracking-[0.22em]`, 11–12px.

### Visual rules

- Editorial layouts: full-bleed imagery, asymmetric hero, oversized serif headlines,
  generous whitespace, restrained ornament (thin rules, small diamond/dot dividers,
  subtle mandala/rangoli inspired line art as SVG, never emoji).
- Radii: cards `rounded-2xl`/`rounded-[28px]`, buttons pill or `rounded-full`/`rounded-xl`.
- Shadows are soft and warm (`shadow-warm`), never harsh grey.
- Motion with Framer Motion: subtle fade/slide reveals (`whileInView`, once), image
  hover scale ≤1.05, drawer/modal transitions. Always respect
  `prefers-reduced-motion`.
- Food photography is the visual focus. Generated illustrative photos live in
  `client/public/images` and are **placeholders** to be replaced by authentic owner
  photos (replace files with the same names or update URLs in admin).
- No fake awards, star ratings, review quotes, "years of legacy" or dish provenance.
- Veg / non-veg marks follow Indian convention: green square with dot (veg), brown/red
  triangle with dot (non-veg).

### BIRYANI home page concept (`client/src/biryani/`)

The public `/` page is a **separate visual concept** (BIRYANI) from the Chiranjeevi Dhaba
design system above. It follows the reference layout/scroll behaviour of
`https://wrapd.aporka.dev/` and must keep its demo disclosures:

- Palette: yellow `#FFB627`, red `#E74C3C`, cream `#FFF1D6`, espresso `#241815`.
- Fonts: Bricolage Grotesque (display) + DM Sans (body), self-hosted in
  `client/public/assets/` (`bricolage.ttf`, `dm.ttf`).
- All styles are scoped under `.biryani-site` in `client/src/biryani/biryani.css`
  (Tailwind preflight is neutralised for headings inside the scope).
- All copy, prices (INR `₹`), products, dishes, fictional reviews and the sample address
  live in `client/src/biryani/data.ts`. Disclosures ("Demo rating and fictional reviews",
  "Demo concept · sample address and hours") must stay visible.
- No real restaurant contact details exist yet: Contact/social entries are disabled
  `aria-disabled="true"` spans, never fake `mailto:` or profile links.
- No GSAP/Three.js: motion uses rAF CSS-variable tweens (`motion.ts`) + CSS keyframes;
  the reference 3D `.glb` stage is replaced by transparent WebP poster cutouts.
- `timeline.ts` implements the desktop cinematic scroll stops (Home/Menu/About/Location).
  `@property` declarations use `inherits:false`, so every CSS variable is set on the
  element whose rule consumes it (`wrap-*`/`stage-alpha` → `.wrap-stage`, `back-*` →
  `.section-frame`, etc.). Call the returned `refresh()` after layout-affecting changes.
- Mobile/tablet and reduced-motion fall back to the static stacked layout
  (`data-static` / `data-touch-stage`, IntersectionObserver `data-mobile-entered`);
  short desktop windows (height < 680) use CSS reveal keyframes.
- Menu feature composition: biryani posters are wider than the reference wrap, so
  `.wm-feature-wrap` is tuned per breakpoint (right of copy on desktop/mobile, below copy
  on tablet) to keep the title/price/description readable.

### Responsive behaviour

Mobile-first. Test at 375px, 768px, 1280px, 1536px. No horizontal scroll. Sticky mobile
"Reserve" action in the header. Tap targets ≥ 44px. Visible focus rings everywhere.

---

## 4. Technology stack

| Layer | Choice | Notes |
|---|---|---|
| Web client | React 19, TypeScript 5, Vite 7 | SPA, `client/` |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) | tokens in `@theme` |
| Motion | Framer Motion 12 | subtle reveals/transitions |
| Routing | React Router 7 (declarative) | public + `/admin/*` routes |
| Icons | lucide-react | no icon fonts |
| Fonts | `@fontsource-variable/fraunces`, `@fontsource-variable/dm-sans` | bundled, no CDN |
| API | Node 24, Express 5, TypeScript | `server/` |
| Validation | zod | shared request schemas |
| Database | PostgreSQL 17 (Supabase-compatible), `pg` | migrations in `supabase/migrations` |
| Auth | JWT (HS256) in httpOnly cookie + bcrypt password hashes | `admin_users` table |
| QR | `qrcode` (server-side PNG/SVG) | download/print from admin |
| Google | Google Places API (New) `places.googleapis.com/v1/places/{id}` | server-side key |
| Instagram | Instagram Graph API (`graph.facebook.com`) optional | server-side token |
| Tests | Vitest + Supertest (API against real Postgres), Playwright (browser smoke) | local Chrome |
| Security | helmet, cors allowlist, express-rate-limit, cookie-parser | see §10 |

**Stack decision record (why not Next.js/Supabase JS client):** the starter had no
code. The build brief explicitly prefers React + React Router SPA, Express + TypeScript
API, and Supabase/PostgreSQL. Supabase is used as the managed PostgreSQL host
(migrations + RLS are Supabase-compatible); the API talks to it over the Postgres
connection string (`DATABASE_URL`) with the `pg` driver, which works identically
against local Docker Postgres and a Supabase project without leaking service keys to the
client. Supabase Auth may replace the custom JWT auth later; `admin_users.user_id` is
reserved for `auth.users`.

---

## 5. Application architecture

```
Browser ── React SPA (Vite build, served by Express in production)
   │  fetch /api/* (same origin, credentials: include)
   ▼
Express API (server/src)
   ├── /api/public      settings, menu, availability, reservations, qr, reviews, instagram
   ├── /api/admin/*     JWT cookie protected: auth, stats, reservations, menu, settings
   ├── middleware       helmet, cors, rate-limit, auth, zod validate, error handler
   └── modules          auth | menu | reservations | settings | reviews | instagram | qr
   ▼
PostgreSQL (Supabase-compatible schema, RLS enabled)
   admin_users · restaurant_settings · menu_categories · menu_items · reservations
```

Key server modules:

- `server/src/config/env.ts` — zod-validated environment.
- `server/src/db/pool.ts` — pg pool + `withTransaction` helper.
- `server/src/db/migrate.ts` / `seed.ts` / `create-admin.ts` — DB lifecycle scripts.
- `server/src/lib/errors.ts`, `http.ts` — `AppError`, async handler, error envelope.
- `server/src/middleware/auth.ts` — `requireAdmin` (verifies cookie JWT, loads active
  admin from DB on every request).
- `server/src/modules/reservations/availability.ts` — pure rule engine (opening hours,
  slot generation, capacity) + transactional booking with `pg_advisory_xact_lock`.

Client structure:

```
client/src
  app/            router, providers
  components/
    layout/       Header, Footer, MobileMenu, Layout, PageHero, SectionHeading, Logo
    ui/           Button, Badge, Field, Input, Select, Textarea, Spinner, Modal, VegMark,
                  Reveal, EmptyState, ErrorState, Skeleton, Toast
    home/         Hero, Story, FeaturedDishes, Highlights, Gallery, ReviewsSection,
                  InstagramSection, ReservationCta, InfoStrip
    menu/         MenuCard, CategoryBar, MenuSearch
    reservations/ BookingForm, BookingSuccess, BookingLookup, SlotPicker
    admin/        AdminLayout, StatCard, ReservationDetail, MenuItemForm, etc.
  pages/          HomePage (renders BiryaniHome), AboutPage, MenuPage, ReservationsPage,
                  ContactPage, NotFoundPage, admin/*
  biryani/        BiryaniHome, MenuSection, ReviewsSection, LocationSection, Emblem,
                  data.ts, motion.ts, timeline.ts, biryani.css (public home concept)
  lib/            api.ts (typed fetch client), types.ts, format.ts, constants.ts
  context/        SettingsContext, AuthContext
```

---

## 6. Database structure

Migration: `supabase/migrations/0001_init.sql` (+ `0002_rls.sql`, `seed.sql`).

| Table | Key columns |
|---|---|
| `admin_users` | `id uuid pk`, `email citext unique`, `password_hash`, `full_name`, `role`, `is_active`, `user_id uuid` (future Supabase auth link), `last_login_at`, timestamps |
| `restaurant_settings` | single row (`id smallint pk check (id=1)`), `name`, `tagline`, contact fields, address fields, `google_place_id`, `google_maps_url`, `google_review_url`, `instagram_url`, `facebook_url`, `opening_hours jsonb`, `booking_rules jsonb`, `public_menu_url`, `is_demo_content bool`, `updated_at` |
| `menu_categories` | `id uuid pk`, `name`, `slug unique`, `description`, `sort_order`, `is_active`, timestamps |
| `menu_items` | `id uuid pk`, `category_id fk → menu_categories on delete restrict`, `name`, `slug`, `description`, `price numeric(10,2) check (price >= 0)`, `is_vegetarian`, `is_available`, `is_featured`, `is_spicy`, `image_url`, `sort_order`, timestamps, unique `(category_id, name)` |
| `reservations` | `id uuid pk`, `reference text unique` (`CD-XXXXXX`), `guest_name`, `phone`, `email`, `reservation_date date`, `time_slot time`, `guests int check (1..40)`, `special_requests`, `status reservation_status` (`pending`,`confirmed`,`rejected`,`cancelled`,`completed`,`no_show`), `admin_notes`, `source`, timestamps |

- Enum `reservation_status`; trigger `set_updated_at()` on all mutable tables.
- Indexes: `reservations (reservation_date, time_slot)` partial on active statuses,
  `reservations (status)`, `reservation_date`, `menu_items (category_id, sort_order)`.
- **Availability rule (server-side, transactional):** active booking statuses are
  `pending` and `confirmed`. Each booking consumes `ceil(guests / seats_per_table)`
  tables. Capacity per slot = `tables_per_slot` in `booking_rules`. Slot windows come
  from `opening_hours[weekday]` (per-day `closed` flag, `open`, `close`,
  `lunch_close/lunch_open` optional break). Booking inserts take
  `pg_advisory_xact_lock(hashtext(date || slot))` so concurrent requests serialize and
  the last table cannot be double-booked.
- **RLS:** enabled on all tables. `menu_categories`, `menu_items`: `anon`/`authenticated`
  may `SELECT` active categories and items belonging to active categories; no public
  writes. `restaurant_settings`: no `anon` access (public data is served through the
  API which strips private fields); `authenticated` admins may read via
  `admin_users.user_id = auth.uid()`. `reservations`: no `anon` access; admin-only
  `SELECT/UPDATE` via the same admin mapping. Inserts happen only through the server
  connection (API validation + capacity lock). `admin_users`: no `anon` access.
- Sample seed data (menu + settings) is labelled demo content (`is_demo_content=true`).

---

## 7. Frontend development rules

- TypeScript strict; no `any` in new code. Use types from `client/src/lib/types.ts`.
- Data comes from the API via `lib/api.ts`; no hard-coded menu items, prices, hours or
  links inside components. Placeholder business info lives in `lib/constants.ts` and is
  merged with settings from the API.
- Every data view handles **loading** (skeleton/spinner), **error** (retry button) and
  **empty** states.
- Forms: client-side validation with inline messages + server error mapping; disable
  submit while pending; never show success unless the API confirms.
- Buttons must do something real. External links use `target="_blank" rel="noreferrer"`.
  Placeholder links render as disabled text with an honest label, never `href="#"`.
- Accessibility: semantic landmarks, skip-link, labelled inputs, `aria-live` for async
  messages, focus-visible rings, modal focus trap + Escape, keyboard-operable filters,
  alt text describing the image.
- Animations respect `useReducedMotion()`.
- Mobile-first classes; verify layouts at 375 / 768 / 1280 px.
- Admin pages live under `/admin`, are wrapped by `RequireAdmin`, and never rely on
  hidden UI for security (server enforces auth).
- The public `/` route is the BIRYANI concept and renders outside `SiteLayout`; it uses
  its own scoped styles/data (see §3) and must never present its demo reviews, rating,
  address, hours or prices as verified Chiranjeevi Dhaba facts.

---

## 8. Backend development rules

- All request bodies/queries validated with zod; reject unknown fields where practical.
- Errors use `AppError(status, code, message, details?)`; central error handler returns
  `{ error: { code, message, details? } }`. Never leak stack traces or SQL errors.
- Async route handlers wrapped with `asyncHandler`.
- Parameterised SQL only (`$1, $2`), no string interpolation of user input.
- Booking creation in a single DB transaction with advisory lock + capacity re-check.
- Reference numbers: `CD-` + 6 chars from an unambiguous alphabet, uniqueness enforced
  by DB and retried on collision.
- Auth: bcrypt (12 rounds), JWT HS256 8h expiry, httpOnly SameSite=Lax cookie
  (`Secure` in production), login rate-limited, `requireAdmin` re-checks `is_active`.
- Logging: minimal request log; never log passwords, tokens, full phone numbers.
- Rate limits: global API limiter + stricter limits on login, reservation create and
  lookup, contact-ish endpoints.
- No simulated notifications. Email/SMS/WhatsApp are not implemented (documented as
  future work until a provider is configured).

---

## 9. API integration instructions

### Google Reviews (official Places API, New)

- Env: `GOOGLE_MAPS_API_KEY` (server only, restrict by API + IP), `GOOGLE_PLACE_ID`
  (also stored in settings), optional `GOOGLE_REVIEW_URL` / `GOOGLE_MAPS_URL` (can be
  set in admin settings instead).
- `GET /api/reviews/google` → if key+place configured: calls
  `https://places.googleapis.com/v1/places/{PLACE_ID}?fields=displayName,rating,userRatingCount,reviews,googleMapsUri&languageCode=en`
  with `X-Goog-Api-Key`, maps to `{ configured: true, rating, totalRatings, reviews[],
  mapsUrl }` with 1-hour in-memory cache. If not configured: `{ configured: false }`.
- UI shows actual data only when `configured === true` and `totalRatings > 0`; otherwise
  an explicit "Google Reviews not connected yet" placeholder with the CTA when a review
  URL is configured.

### Instagram

- Env (optional): `INSTAGRAM_ACCESS_TOKEN`, `INSTAGRAM_BUSINESS_ACCOUNT_ID`.
- `GET /api/instagram/feed` → Graph API `/{ig-user-id}/media?fields=caption,media_url,
  permalink,media_type,thumbnail_url&limit=9`. If missing → `{ configured:false }`.
  Profile link from settings `instagram_url`.
- UI: profile CTA when URL exists; curated gallery from owner-supplied images; no
  scraping and no fake posts.

### Google Maps

- Embed iframe only when `google_place_id` or explicit `google_maps_embed_url` exists
  (maps embed via `https://www.google.com/maps?q=...&output=embed` with configured
  place/coords); directions link from settings. Until then, a labelled placeholder.

### QR code

- `qrcode` library on the server. Destination = `settings.public_menu_url` if set, else
  `PUBLIC_SITE_URL` env + `/menu`, else request origin + `/menu` (dev only; admin UI
  warns when the URL is localhost).
- `GET /api/menu/qr?format=png|svg&download=1` → image with `Content-Disposition`.

---

## 10. Security guidelines

- Secrets only in `.env` (gitignored). `.env.example` contains placeholders only.
- Admin cookie: `HttpOnly; SameSite=Lax; Path=/; Secure` (prod). No tokens in
  localStorage. `credentials: 'include'` on client fetches.
- CORS allowlist via `CORS_ORIGINS` (dev: `http://localhost:5173`).
- Helmet security headers; JSON body limit `50kb`.
- Server-side validation for every mutation; client validation is UX only.
- Rate limiting on `/api/admin/auth/login`, `POST /api/reservations`,
  `POST /api/reservations/lookup`, global API limiter.
- Generic login error message (no user enumeration); dummy bcrypt compare for unknown
  email.
- Reservation lookup requires both reference AND phone match.
- Admin API returns full guest data only to authenticated admins.
- Public settings endpoint strips nothing sensitive by construction (explicit field
  allowlist; never returns admin emails, tokens, API keys, Place API key).
- Keep dependencies minimal and audited; run `npm audit` before deployment.

---

## 11. Completed work

> Updated after every task. See `docs/PROJECT_STATUS.md` for file-level detail.

### Phase 0 — Discovery (done)
- Inspected working directory `/home/vitcse/Downloads` (unrelated university files).
- Extracted and read `chiranjeevi-dhaba-codex-starter.zip` (docs-only starter: skill,
  prompt, status — no application code).
- Verified environment: Node 24.4, npm 11.4, Docker 29.7 (running), Chrome, network.

### Phase 1 — Foundation (done)
- Created project at `chiranjeevi-dhaba/` with docs-first plan, AGENTS.md, this skill.
- Created docs: `PROJECT_STATUS.md`, `REQUIREMENTS.md`, `TECHNICAL_ARCHITECTURE.md`,
  `DATABASE.md`, `API.md`, `TESTING.md`, `DEPLOYMENT.md`.
- Set up npm workspaces: `client/` (Vite + React 19 + TS + Tailwind v4 + Framer Motion
  + React Router 7) and `server/` (Express 5 + TS).
- Design system tokens, bundled fonts, shared layout: Header (scroll-aware, mobile
  drawer), Footer, page shell, placeholder routes.
- Local PostgreSQL via `docker-compose.yml`.

### Phase 2 — Customer website (in progress)
- **BIRYANI cinematic home page (done, demo data)** — `/` now renders the BIRYANI
  concept (`client/src/biryani/`): loader + hero intro, `FULLY / LOADED` hero with
  product selector (Chicken Dum ₹349 / Mutton Dum ₹429), four-stop cinematic scroll
  timeline (Home 0, Menu 1035, About 1845, Location 2475 at 1440×900), travelling handi
  poster, menu with category filters and 9 dishes, 3-page fictional review carousel,
  location section with illustrated map + sample address/hours + Google Maps directions
  link, footer with disabled social/contact spans. Static fallbacks for mobile/tablet,
  reduced motion and short desktop windows. Assets credited in `docs/IMAGE_CREDITS.md`.
- Still pending for Phase 2: DB schema/seed + public API wiring, About/Menu/Reservations/
  Contact pages (still Phase 1 placeholders), replacing the home demo data with real
  owner-confirmed content.

---

## 12. Current development phase

**Phase 2 — Customer website is in progress.** Public home page is built as the BIRYANI
cinematic concept (demo data, static content). Next: DB-backed public API + remaining
customer pages (About, Menu, Reservations, Contact) with real data.

---

## 13. Pending features

- [ ] Phase 2 — DB schema + migration + seed; public menu API; Home (BIRYANI concept
      done with demo data), About, Menu, Contact pages with full design and real data.
- [ ] Phase 3 — Reservation API (availability, transactional booking, lookup), booking
      form, confirmation, status lookup.
- [ ] Phase 4 — QR code endpoint + admin download/print UI (endpoint may land in 2).
- [ ] Phase 5 — Google Reviews / Maps / Instagram integration points + placeholders.
- [ ] Phase 6 — Admin auth, dashboard, reservations, menu, settings.
- [ ] Phase 7 — Full test pass (vitest integration, Playwright smoke, responsive,
      accessibility) and fixes.
- [ ] Phase 8 — Production build, env/deployment documentation.
- [ ] Owner inputs: verified address, phone, opening hours, real menu + prices,
      capacity rules, Google Place ID / review URL, Instagram handle, authentic photos.

---

## 14. Bugs and testing results

| When | Check | Result |
|---|---|---|
| Phase 1 | `npm run typecheck` | PASS (server tsc + client tsc -b) |
| Phase 1 | `npm run build` | PASS (client Vite build, server tsc) |
| Phase 1 | `GET /api/health` on built server | PASS — 200 `{status:"ok"}` |
| Phase 1 | `docker compose up -d db` | PASS — Postgres 17 healthy on :5433 |
| Phase 1 | Image generation tool | Not available (credential error) → used locally stored Pexels/CC placeholder photos, credited in `docs/IMAGE_CREDITS.md` |
| Phase 1 | `npm install` | Required `--legacy-peer-deps` (npm 11 arborist bug with vitest peers); `.npmrc` records this |
| 2026-12-20 | `tsc -p server/tsconfig.json --noEmit` + `tsc -p client/tsconfig.app.json --noEmit` (run directly; npm scripts lack `.cmd` shims in this `node_modules`) | PASS — both exit 0 |
| 2026-12-20 | Client production build via Vite with `@rollup/wasm-node` (native Rollup `.node` blocked by Windows Application Control here) | PASS — JS 463.79 kB (149.29 kB gzip), CSS 101.55 kB (20.26 kB gzip) |
| 2026-12-20 | Playwright smoke @1440×900 (`vite preview`): loader, hero intro, wheel → Menu 1035, PageDown → About 1845, End → Location 2475, Home → 0, nav clicks, `/#menu` deep link | PASS — stops match reference; no page errors |
| 2026-12-20 | Menu feature composition (chicken + mutton) + category filters | PASS — poster right of copy on desktop/mobile, below copy on tablet; filters correct |
| 2026-12-20 | Review carousel (click + Enter) | PASS — 3 pages advance, dots update |
| 2026-12-20 | Responsive/static checks: 1280×640, 820×1180, 390×844 touch, reduced-motion 1440×900 | PASS — static fallbacks render all sections, 23 mobile reveal targets, no horizontal overflow |
| 2026-12-20 | `npm test` (server integration tests) | NOT RUN — no Docker/PostgreSQL available in this environment and no test files exist under `server/src` yet |
| 2026-12-20 | `vite preview` network log | Only expected 500 on `/api/settings/public` (API server not running under preview; `SettingsProvider` falls back to defaults; home page uses `data.ts`) |

_Known caveats:_ npm scripts (`typecheck`/`build`/`test`) need a clean `npm install` with
working `.bin` shims and Rollup native binaries; the `/api/settings/public` 500 under
`vite preview` is expected without the API server (use `npm run dev`). No known bugs in
the home page.
