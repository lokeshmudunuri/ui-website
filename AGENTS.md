# AGENTS.md — Chiranjeevi Dhaba

Instructions for every AI agent / developer working in this repository.

## Mandatory first step

Before doing anything else, read the project skill completely:

- **`.opencode/skills/restaurant-development/SKILL.md`**
- `docs/PROJECT_STATUS.md`
- `docs/REQUIREMENTS.md`
- `docs/TECHNICAL_ARCHITECTURE.md`

The skill is the single source of truth for brand, architecture, conventions, current
progress, pending features and known bugs. Follow it for every change.

## Rules

1. **Inspect before editing.** Check the repository state, existing code and docs first.
   Never delete or overwrite existing work without understanding it.
2. **Work in phases.** Pick the next unfinished item from `docs/PROJECT_STATUS.md`,
   implement it in small verifiable steps, run the app/tests, then update docs.
3. **Update progress after every completed task:**
   - update `.opencode/skills/restaurant-development/SKILL.md` (Completed work, Current
     development phase, Pending features, Bugs & testing results),
   - update `docs/PROJECT_STATUS.md` (what was actually implemented, files created or
     modified, tests performed and results, unfinished work).
4. **Never mark incomplete work as complete.** If something is only a placeholder or
   needs external credentials, say so explicitly.
5. **Honesty about data.** Never invent restaurant facts: address, phone, opening hours,
   menu prices, Google ratings/reviews, Instagram posts, awards or history. Sample /
   placeholder content must be labelled as such and live in one configurable place.
6. **No fake functionality.** No simulated bookings, no dead buttons, no broken links,
   no mocked "success" states. Bookings only succeed when persisted in PostgreSQL.
7. **Security.** No secrets in source control or client bundles. Validate everything on
   the server. Protect `/api/admin/*` and `/admin` on the server, not just in the UI.
8. **Quality gates before reporting done:** `npm run typecheck`, `npm run build`,
   `npm test` (server), and a manual/automated smoke test of the touched screens.

## Repository layout

```
client/     React + TypeScript + Vite + Tailwind v4 + Framer Motion + React Router SPA
server/     Node + Express 5 + TypeScript API (pg, zod, JWT cookie auth)
supabase/   PostgreSQL migrations (Supabase-compatible, RLS enabled) + seed SQL
docs/       Requirements, architecture, project status, DB, API, deployment, testing
.opencode/  Project skill (restaurant-development)
scripts/    Local helper scripts (dev database, smoke checks)
```

## Commands

```bash
npm run db:up          # start local PostgreSQL container
npm run db:reset       # re-apply migrations + seed + admin bootstrap
npm run dev            # run API (:4000) and web (:5173) together
npm run typecheck      # typecheck both workspaces
npm run build          # production build of both workspaces
npm test               # server integration tests (needs local DB)
```

## Skill maintenance

The skill file must always contain these sections and be kept current:

Project overview · Restaurant identity · Design guidelines · Technology stack ·
Application architecture · Database structure · Frontend development rules · Backend
development rules · API integration instructions · Security guidelines · Completed work ·
Current development phase · Pending features · Bugs and testing results.
