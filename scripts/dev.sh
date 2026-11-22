#!/usr/bin/env bash
# scripts/dev.sh — Arranca Supabase local + Next.js en paralelo.
# Requiere pnpm@9.15.9 instalado vía corepack: `corepack enable && corepack prepare pnpm@9.15.9 --activate`.
# npm está prohibido (ver REGLAS_IMPORTANTES.md Sección 14).
# Comentarios en español neutro.

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "==> Verificando pnpm..."
if ! command -v pnpm >/dev/null 2>&1; then
  echo "ERROR: pnpm no está instalado. Active corepack: 'corepack enable && corepack prepare pnpm@9.15.9 --activate'." >&2
  exit 1
fi

echo "==> Verificando Supabase CLI..."
if ! command -v supabase >/dev/null 2>&1; then
  echo "ERROR: Supabase CLI no está instalado. Ver docs/DEVELOPMENT.md." >&2
  exit 1
fi

echo "==> Verificando Docker (requerido por 'supabase start')..."
if ! command -v docker >/dev/null 2>&1; then
  echo "ADVERTENCIA: Docker no se detectó. 'supabase start' puede fallar." >&2
fi

echo "==> Iniciando Supabase local (Postgres, Auth, Storage, Edge Runtime)..."
supabase start || {
  echo "ERROR: 'supabase start' falló. Revisa que Docker esté corriendo." >&2
  exit 1
}

echo "==> Iniciando Next.js (apps/web)..."
exec pnpm --filter web dev
