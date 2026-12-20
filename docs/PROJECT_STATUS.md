# Chiranjeevi Dhaba — Project Status

**Last updated:** 2026-12-20 (BIRYANI cinematic home page)
**Overall status:** Phase 1 complete · Phase 2 in progress (public home page built as a
BIRYANI demo concept; About/Menu/Reservations/Contact pages still placeholders; server
modules untracked/WIP and not yet verified by tests).

This is the authoritative, file-level progress log. The project skill
(`.opencode/skills/restaurant-development/SKILL.md`) holds the conventions; this file
records what was actually built, tested and what remains. Never mark an item done
until it is implemented and verified.

## Phase tracker

| Phase | Scope | Status |
|---|---|---|
| 0 | Discovery: inspect repo, starter pack, environment | ✅ Done |
| 1 | Foundation: docs, skill, workspaces, design system, layout, local DB | ✅ Done |
| 2 | Customer website: DB schema/seed, public API, Home, About, Menu, Contact | 🔄 In progress — Home done (BIRYANI concept); other pages pending |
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

## Phase 2 — Customer website (in progress)

### Public home page — BIRYANI cinematic concept (done, demo data)
- Replaced the placeholder `/` page with a **BIRYANI** demo concept that replicates the
  layout and cinematic scroll transitions of the reference site `https://wrapd.aporka.dev/`
  (wrap/taco artwork and copy replaced with biryani artwork and copy).
- Route structure: index route now renders `<HomePage />` → `<BiryaniHome />` **outside**
  `SiteLayout` (keeps `SettingsProvider`); `/about`, `/menu`, `/reservations`, `/contact`
  remain inside `SiteLayout` and are still Phase 1 placeholders.
- Sections (all on one page, `#home`, `#menu`, `#about`, `#location`):
  - **Loader + hero intro** — BIRYANI loader, staggered headline/poster/ingredients reveal
    (rAF CSS-variable tweens in `motion.ts`; no GSAP or Three.js added). `FULLY / LOADED`
    headline, handi poster, hand-drawn spice cutouts, "SLOW COOKED" sticker, two product
    selectors with coin crops and INR prices.
  - **Cinematic scroll timeline** (`timeline.ts`) — desktop (≥1000px wide, ≥680px tall,
    fine pointer, motion allowed) snaps between four stops: Home 0, Menu 1035, About 1845,
    Location 2475 at 1440×900 (run height 375svh). Wheel/PageDown/PageUp/Home/End
    navigation, nav clicks, deep links (`/#menu`), the `.wrap-stage` poster travels from
    the hero into the menu feature panel and fades out at About; section frames and
    content fade/slide between scenes.
  - **Menu** — "THE MENU" heading, red feature panel (title, price, description, poster)
    that follows the selected product, category filters (Biryanis, Kebabs, Sides, Drinks)
    and dish grid. Overview shows 6 dishes; filters show every matching dish.
  - **About / reviews** — "Loved by Locals", 4.8/5 demo rating, 3-page carousel of 9
    fictional reviews (arrows, page dots, keyboard-operable), floating product cutouts,
    "Demo rating and fictional reviews" disclosure.
  - **Location / footer** — "FIND US", illustrated map SVG, sample address + hours, Google
    Maps directions link (searches the sample address), "Demo concept · sample address and
    hours" disclosure, footer nav anchors, social/contact rendered as disabled
    `aria-disabled="true"` spans (no fake `mailto:`/external profile links).
- Non-cinematic fallbacks: reduced-motion and mobile/tablet (`data-static` /
  `data-touch-stage`) render the stacked static layout with IntersectionObserver reveal
  (`data-mobile-entered`); short desktop (height < 680) uses CSS reveal keyframes.
- Demo content lives in one place: `client/src/biryani/data.ts` (products, dishes, reviews,
  location, disclosures, INR `priceLabel`). Page `<title>`/meta describe it as a fictional
  concept with sample content only.
- Assets: 2 hero cutouts + 7 dish cutouts + 6 original spice SVGs in
  `client/public/assets/biryani/`, self-hosted fonts `bricolage.ttf` / `dm.ttf` in
  `client/public/assets/` (credits/licences in `docs/IMAGE_CREDITS.md`).

### Files created / modified (this task)
```
client/index.html                                 title, meta, theme-color, font/hero preload
client/src/App.tsx                                index route moved outside SiteLayout
client/src/pages/HomePage.tsx                     renders <BiryaniHome />
client/src/biryani/BiryaniHome.tsx                page shell, loader, hero, observers, timeline wiring
client/src/biryani/MenuSection.tsx                menu heading, feature panel, filters, dishes
client/src/biryani/ReviewsSection.tsx             about section, carousel, parallax
client/src/biryani/LocationSection.tsx            map SVG, location info, directions, footer
client/src/biryani/Emblem.tsx                     logo + handi SVG marks
client/src/biryani/data.ts                        all demo content + disclosures
client/src/biryani/motion.ts                      rAF CSS-variable tween helper, media query hook
client/src/biryani/timeline.ts                    cinematic scroll timeline (destroy/refresh handle)
client/src/biryani/biryani.css                    scoped reference CSS + loader/intro/review/static rules
client/public/assets/{bricolage.ttf,dm.ttf}       self-hosted OFL fonts
client/public/assets/biryani/*                    hero/dish cutouts + spice SVGs
docs/IMAGE_CREDITS.md                             added BIRYANI asset credits & licences
docs/PROJECT_STATUS.md · .opencode/skills/restaurant-development/SKILL.md
```

### Tests performed (this task)
| Check | Result |
|---|---|
| `tsc -p server/tsconfig.json --noEmit` (direct, see caveat) | PASS |
| `tsc -p client/tsconfig.app.json --noEmit` (direct) | PASS |
| Client production build (`vite build client`, wasm rollup — see caveat) | PASS — JS 463.79 kB (149.29 kB gzip), CSS 101.55 kB (20.26 kB gzip) |
| Desktop 1440×900 smoke (Playwright + headless Chrome, `vite preview`) | PASS — loader exits, hero renders, wheel → Menu (1035), PageDown → About (1845), End → Location (2475), Home → 0, nav clicks work, `#menu` deep link opens at Menu with loader skipped |
| Menu feature at stop 1 (chicken + mutton) | PASS — poster sits right of title/price/description; switching product updates title, price, poster, `aria-pressed` |
| Menu filters | PASS — Biryanis/Kebabs/Sides/Drinks filter correctly (Kebabs → Tandoori Chicken, Paneer Tikka; Drinks → Mango Lassi, Masala Chai) |
| Review carousel | PASS — next arrow click and Enter key advance cards/dots; 3 pages |
| Non-cinematic desktop 1280×640 | PASS — static layout, all sections visible, no overflow |
| Tablet 820×1180 | PASS — `data-static`/`data-touch-stage`, stacked layout, feature poster below copy, no overflow |
| Mobile 390×844 (touch) | PASS — hero, "Explore menu" scrolls to `#menu`, filters, review pagination, footer Home → top; 23 reveal targets entered; no horizontal overflow |
| Reduced motion 1440×900 | PASS — `data-static` static layout, all sections visible, no overflow |
| Console / network | No page errors; only expected `/api/settings/public` 500 under `vite preview` (no API server running; `SettingsProvider` falls back; home page does not consume API settings) |
| `npm test` (server integration tests) | NOT RUN — no Docker/PostgreSQL in this environment and no server test files exist under `server/src` yet |

### Caveats / environment notes
- `npm run typecheck` / `npm run build` scripts fail in this shell because the existing
  `node_modules` was installed without Windows `.cmd` shims for `tsc`/`vite`/`vitest`;
  equivalent commands were run directly with `node node_modules/...`. On a fresh
  `npm install` the npm scripts should be re-run.
- Windows Application Control blocks Rollup's native `.node` binary here; for local
  verification `node_modules/rollup` was temporarily swapped for `@rollup/wasm-node@4.71.1`
  and missing win32 native packages were copied in. `package.json` / `package-lock.json`
  are unchanged; re-verify `npm run build` after a clean install.
- The BIRYANI home page uses static demo data from `data.ts`, not the database/API. It is
  a visual concept only; it does not book tables or process orders.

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
