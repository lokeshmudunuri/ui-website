# Chiranjeevi Dhaba — Project Status

**Last updated:** 2026-12-19 (after Phase 1)
**Overall status:** Phase 1 complete · Phase 2 next.

This is the authoritative, file-level progress log. The project skill
(`.opencode/skills/restaurant-development/SKILL.md`) holds the conventions; this file
records what was actually built, tested and what remains. Never mark an item done
until it is implemented and verified.

## Phase tracker

| Phase | Scope | Status |
|---|---|---|
| 0 | Discovery: inspect repo, starter pack, environment | ✅ Done |
| 1 | Foundation: docs, skill, workspaces, design system, layout, local DB | ✅ Done |
| 2 | Customer website: DB schema/seed, public API, Home, About, Menu, Contact | ⏳ Next |
| 3 | Booking: availability engine, reservation API, booking form, lookup | ⬜ Pending |
| 4 | QR digital menu: QR endpoint, admin download/print | ⬜ Pending |
| 5 | Integrations: Google Reviews/Maps, Instagram (real or honest placeholder) | ⬜ Pending |
| 6 | Admin: auth, dashboard, reservations, menu manager, settings | ⬜ Pending |
| 7 | Testing: API integration tests, browser E2E, responsive, accessibility | ⬜ Pending |
| 8 | Deployment: production build, env + deployment documentation | ⬜ Pending |

Legend: ✅ done & verified · 🔄 in progress · ⏳ next · ⬜ pending · ⚠️ blocked on owner input.

---

## Phase 0 — Discovery (done)

- Working directory `/home/vitcse/Downloads` contains unrelated personal files; no
  existing application code. Created a dedicated project folder `chiranjeevi-dhaba/`.
- Extracted `chiranjeevi-dhaba-codex-starter.zip` (docs only: skill, prompt, status —
  no source code) and preserved its brand/honesty/booking rules in the new skill.
- Stack: starter suggested Next.js; the build brief explicitly prefers React SPA +
  Express + Supabase/PostgreSQL, and no code existed to preserve → React/Vite +
  Express/TS + PostgreSQL (Supabase-compatible) chosen.
- Environment: Node 24.4, npm 11.4, Docker 29.7 (running), Chrome (for E2E later),
  Python 3.10 + PIL (image processing).

## Phase 1 — Foundation (done)

### Implemented
- npm workspaces monorepo: `client/` and `server/`, root orchestration scripts.
- PostgreSQL 17 container via `docker-compose.yml` (host port `5433`), healthy.
- Server foundation: zod-validated env loader (root `.env`), pg pool with type parsers
  (DATE/TIME strings, NUMERIC → number), transaction helper, `AppError` helpers,
  `asyncHandler`, Express app factory with `GET /api/health`, graceful shutdown.
- Client foundation: Vite 7 + React 19 + TypeScript 5.9 strict + Tailwind CSS v4
  (`@theme` tokens) + Framer Motion 12 + React Router 7 + lucide-react.
- Bundled fonts (`@fontsource-variable/fraunces` normal+italic, `dm-sans`) — no CDN.
- Design system in `client/src/index.css`: colour tokens (espresso/clay/cream/forest/
  saffron/ink), display + sans fonts, shadows, grain/stripes textures, field + button
  base styles, reduced-motion handling, warm scrollbar.
- Shared layout: fixed scroll-aware `Header` with desktop nav + accessible mobile
  drawer (Escape/scroll lock/focus), dark `Footer` with hours, contact placeholders,
  photo-credits modal, `PageHero` banner, skip link, scroll manager.
- UI primitives: `Button` (polymorphic button/link/anchor, 6 variants, loading),
  `Reveal` (reduced-motion aware), `VegMark` (Indian veg/non-veg symbols),
  `SectionHeading` + `Ornament`, `Modal` (portal, focus trap, Escape), `Spinner`,
  `ErrorBlock`, `EmptyBlock`, `Skeleton`, brand icons (Instagram/Facebook/Google).
- Client data layer: typed API wrapper (`ApiError`, `apiFetch`), full shared types,
  formatting helpers (INR, IST dates, opening hours), placeholder fallback settings,
  `SettingsProvider` (loads `/api/settings/public` with graceful fallback).
- Placeholder photography downloaded and optimized into `client/public/images/`
  (20 files, 1000×750 / hero 1920×1080) with credits in `docs/IMAGE_CREDITS.md`.
- Documentation: `AGENTS.md`, skill file, `docs/REQUIREMENTS.md`,
  `docs/TECHNICAL_ARCHITECTURE.md`, `docs/IMAGE_CREDITS.md`, this file.
- Local `.env` created (gitignored) with generated JWT secret + dev admin credentials;
  `.env.example` documents every variable with placeholders only.

### Files created / modified (Phase 1)
```
AGENTS.md · .gitignore · .npmrc · .env.example · .env (gitignored) · docker-compose.yml
package.json
.opencode/skills/restaurant-development/SKILL.md
docs/{PROJECT_STATUS,REQUIREMENTS,TECHNICAL_ARCHITECTURE,IMAGE_CREDITS}.md
server/package.json · server/tsconfig.json · server/vitest.config.ts
server/src/index.ts · server/src/app.ts
server/src/config/env.ts · server/src/db/pool.ts · server/src/lib/{errors,http}.ts
client/package.json · client/tsconfig*.json · client/vite.config.ts · client/index.html
client/public/favicon.svg · client/public/images/*.jpg (20 placeholder photos)
client/src/{main.tsx,App.tsx,index.css,vite-env.d.ts}
client/src/lib/{types,api,format,constants,credits}.ts
client/src/context/SettingsContext.tsx
client/src/components/ui/{Button,Reveal,VegMark,States,Modal,SectionHeading,BrandIcons}.tsx
client/src/components/layout/{Logo,Header,Footer,Layout,PageHero}.tsx
client/src/pages/*.tsx (placeholder pages — replaced in Phase 2)
```

### Tests performed (Phase 1)
| Check | Result |
|---|---|
| `npm install` (with `--legacy-peer-deps`, recorded in `.npmrc`) | PASS — 387 packages |
| `docker compose up -d db` | PASS — healthy |
| `npm run typecheck` | PASS |
| `npm run build` | PASS — client JS 422 kB (136 kB gzip), CSS 51 kB |
| Boot built server + `GET /api/health` | PASS — 200 OK |
| `npm run dev` both services + browser check | Verified at start of Phase 2 |

### Notes / decisions
- `legacy-peer-deps=true` in `.npmrc` works around an npm 11 arborist crash
  (`edgesOut` null) triggered by vitest peer resolution in workspaces.
- lucide-react v1 no longer ships brand icons → local SVG `BrandIcons.tsx`.
- Image-generation tool failed with credential error → used Pexels (Pexels License)
  and CC-licensed Wikimedia/Flickr photos, stored locally, credited on-site.
- Pages currently render placeholder `PageHero` content only (not counted as built).

---

## Pending (next phases)

Phase 2 → 8 as listed in the tracker. Details will be appended to this file after each
phase with files, tests and results.

## Owner inputs still required (blocking real data, not development)

- Verified restaurant address, map pin / Google Place ID, Google Maps + review URLs.
- Phone / WhatsApp number and email.
- Real opening days and hours.
- Confirmed menu (categories, dishes, descriptions, prices, veg/non-veg, availability).
- Table capacity, slot interval/duration, booking horizon, confirmation policy.
- Official Instagram profile URL and (optional) Instagram Graph API credentials.
- GENUINE food/interior photographs and logo.
- Production domain and Supabase project connection string (for deployment).
- Google Cloud API key with Places API (New) enabled (server-side only).

## Credentials present locally (not committed)

- `.env` (gitignored) holds a random `JWT_SECRET` and local dev admin:
  `admin@chiranjeevidhaba.local` / password stored in `.env` (`ADMIN_PASSWORD`).
- No Google / Instagram credentials are configured — integrations will show honest
  placeholders until supplied.

## Commands

```bash
npm run db:up        # start local PostgreSQL 17 (host port 5433)
npm run db:reset     # migrations + seed + admin bootstrap (available from Phase 2)
npm run dev          # API :4000 + web :5173
npm run typecheck    # both workspaces
npm run build        # client + server production builds
npm test             # server integration tests (from Phase 3)
```
