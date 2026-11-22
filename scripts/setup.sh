#!/usr/bin/env bash
# scripts/setup.sh — Bootstrap completo del proyecto NEXORA.
# Requiere pnpm@9.15.9 instalado vía corepack: `corepack enable && corepack prepare pnpm@9.15.9 --activate`.
# npm está prohibido (ver REGLAS_IMPORTANTES.md Sección 14).
# 1) Instala dependencias con pnpm
# 2) Arranca Supabase local
# 3) Aplica migraciones y seed

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if ! command -v pnpm >/dev/null 2>&1; then
  echo "ERROR: pnpm no está instalado. Active corepack: 'corepack enable && corepack prepare pnpm@9.15.9 --activate'." >&2
  exit 1
fi

echo "==> [1/4] Instalando dependencias (pnpm workspaces)..."
pnpm install --frozen-lockfile

echo "==> [2/4] Iniciando stack local de Supabase (Docker)..."
if ! command -v supabase >/dev/null 2>&1; then
  echo "ERROR: Supabase CLI no instalado. Ver docs/DEVELOPMENT.md." >&2
  exit 1
fi
supabase start

echo "==> [3/4] Aplicando migraciones + datos semilla..."
supabase db reset --no-seed || {
  echo "ERROR: las migraciones fallaron. Revisa supabase/migrations/." >&2
  exit 1
}
supabase db seed || echo "ADVERTENCIA: seed omitido (puede ser intencional en CI)."

echo "==> [4/4] Listo. Ejecuta 'bash scripts/dev.sh' para desarrollar."
