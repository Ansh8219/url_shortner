#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

echo "[migrate] Working directory: $ROOT"
echo "[migrate] Generating Alembic revision (autogenerate)..."
if ! alembic revision --autogenerate -m "auto"; then
  echo "[migrate] ERROR: alembic revision failed" >&2
  exit 1
fi
echo "[migrate] Applying migrations (upgrade head)..."
if ! alembic upgrade head; then
  echo "[migrate] ERROR: alembic upgrade failed" >&2
  exit 1
fi
echo "[migrate] Done."
