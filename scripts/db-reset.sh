#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
echo "[db:reset] starting local Postgres (if not running)…"
docker compose up -d db >/dev/null
echo "[db:reset] waiting for Postgres health…"
for i in $(seq 1 30); do
  if docker inspect --format='{{.State.Health.Status}}' chiranjeevi-dhaba-db 2>/dev/null | grep -q healthy; then break; fi
  sleep 1
done
echo "[db:reset] applying migrations + demo seed + admin bootstrap…"
npm run db:seed -w server
echo "[db:reset] done."
