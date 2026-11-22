# Guía de desarrollo — NEXORA

> Cómo levantar el entorno local, ejecutar tests y desplegar.

## 1. Pre-requisitos

| Herramienta | Versión | Notas |
|-------------|---------|-------|
| Node.js | ≥ 20.x | LTS. Requerido por Next 14 y Deno. |
| pnpm | 9.15.9 | Gestor obligatorio; npm está prohibido. |
| Supabase CLI | ≥ 1.180.x | `brew install supabase/tap/supabase` o `pnpm dlx supabase`. |
| Docker Desktop | última | Requerido por `supabase start` (Postgres + GoTrue + Storage + Edge Runtime en contenedores). |
| Git | ≥ 2.40 | Para control de versiones. |
| (Opcional) Deno | 1.45+ | Solo si va a ejecutar Edge Functions localmente sin Docker. |

## 2. Sobre pnpm

NEXORA usa obligatoriamente `pnpm@9.15.9`. NPM está prohibido por los ataques de cadena de suministro Mini Shai-Hulud y PromptMink reportados en mayo de 2026. Consulte [[../REGLAS_IMPORTANTES|REGLAS_IMPORTANTES.md]], Sección 14, para el protocolo completo.

En entornos nuevos, activar la versión fija con:

```bash
corepack enable && corepack prepare pnpm@9.15.9 --activate
```

No instalar pnpm mediante NPM. El repositorio usa workspaces y el store content-addressable de pnpm reduce el uso de disco al compartir paquetes entre aplicaciones.

## 3. Setup inicial

```bash
# 1. Clonar e instalar dependencias (workspaces)
git clone <repo-url> nexora_proyectofinal
cd nexora_proyectofinal
pnpm install

# 2. Variables de entorno
cp .env.example .env
cp apps/web/.env.example apps/web/.env.local
# Edite apps/web/.env.local con las claves que imprime `supabase start`.

# 3. Bootstrap completo (Docker + Supabase + migraciones + seed)
bash scripts/setup.sh

# 4. Arrancar desarrollo
bash scripts/dev.sh
```

Tras `supabase start`, la terminal muestra URLs y claves. Copie `API URL` y `anon key` en `apps/web/.env.local`.

> Las claves cambian entre entornos (local/staging/prod). El `service_role` **nunca** debe estar en `apps/web/.env.local` — vive solo en `supabase/.env` o variables de plataforma.

## 4. Scripts disponibles

### Raíz (`package.json`)

| Comando | Acción |
|---------|--------|
| `pnpm dev` | `next dev` en `apps/web` (puerto 3000). |
| `pnpm build` | Build de producción Next. |
| `pnpm start` | Sirve el build de producción. |
| `pnpm lint` | ESLint en `apps/web`. |
| `pnpm typecheck` | `tsc --noEmit` en `apps/web`. |
| `pnpm test` | Vitest en modo run. |
| `pnpm test:unit` | Solo unit. |
| `pnpm test:e2e` | Playwright (requiere dev server). |
| `pnpm test:coverage` | Vitest con coverage V8. |
| `pnpm supabase:start` | Arranca el stack local. |
| `pnpm supabase:reset` | Drop + recreate + migrate + seed. |
| `pnpm setup` | Alias de `bash scripts/setup.sh`. |
| `pnpm dev:all` | Alias de `bash scripts/dev.sh`. |

### Frontend (`apps/web`)

| Comando | Acción |
|---------|--------|
| `pnpm dev` | `next dev` puerto 3000. |
| `pnpm build` | Build producción. |
| `pnpm start` | Sirve build. |
| `pnpm lint` | ESLint (Next config). |
| `pnpm typecheck` | `tsc --noEmit`. |
| `pnpm test` | Vitest run. |
| `pnpm test:unit` | Vitest --dir tests/unit. |
| `pnpm test:e2e` | Playwright. |
| `pnpm test:coverage` | Vitest + `@vitest/coverage-v8`. |

## 5. Variables de entorno

### Raíz (`.env`)

```text
NEXORA_SUPABASE_URL=...
NEXORA_SUPABASE_ANON_KEY=...
NEXORA_SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_APP_NAME=NEXORA
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Frontend (`apps/web/.env.local`)

```text
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

> El frontend **solo** consume `NEXT_PUBLIC_*`. Las claves `service_role` jamás llegan al bundle del cliente.

## 6. Convenciones de commits (Conventional Commits)

```text
feat: añadir validación de solapamientos en reservas
fix: corregir timezone en reservas vencidas
chore: actualizar shadcn/ui a 0.9.x
docs: documentar RBAC en docs/RBAC.md
test: cubrir validar-reserva con casos RN3
refactor: extraer helper de fechas en lib/utils.ts
```

- Scope opcional: `feat(reservas): ...`.
- Body en español permitido.
- **Nunca** añadir `Co-Authored-By` ni atribución a IA.

## 7. Flujo de testing

### Unit / Integration — Vitest

```bash
cd apps/web
pnpm test:unit
pnpm test
pnpm test:coverage
```

RNF24 — umbral mínimo **70 %** en validaciones de reservas e inventario y lógica crítica de Edge Functions.

### E2E — Playwright

```bash
cd apps/web
pnpm exec playwright install chromium
pnpm test:e2e
```

Specs en `apps/web/tests/e2e/`. Cada spec es independiente. Se asume que `supabase start` está corriendo.

### Verificación de seguridad (OWASP Top 10:2025)

Antes de cada commit o PR relevante, ejecutar el pipeline de seguridad documentado en `docs/OWASP.md` seccion "Verification pipeline". Resumen:

```bash
# 1) Secret leak detection (A03 / A04)
gitleaks detect --source . --verbose

# 2) Dependency vulnerabilities (A03)
pnpm audit
pnpm audit --prod  # solo deps de produccion

# 3) Verificar que no se introdujo npm (regla 14.5)
grep -rE "\\bnpm (install|run|test|start|exec)\\b" --include="*.json" --include="*.sh" --include="*.ts" . 2>/dev/null | grep -v "node_modules" | grep -v "REGLAS_IMPORTANTES" | head -5
# Esperado: cero matches.

# 4) Cabeceras HTTP de seguridad (A02) — cuando se implemente en next.config.mjs
curl -sI http://localhost:3000 | grep -iE "x-frame-options|content-security-policy|strict-transport-security|x-content-type-options"
# Esperado: todas presentes antes del primer release a produccion.

# 5) RLS habilitado en todas las tablas sensibles (A01)
psql "$DATABASE_URL" -c "SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public' AND rowsecurity = false;"
# Esperado: cero tablas sin RLS en `public`.

# 6) Smoke test OWASP ZAP baseline (A01, A05, A07) — opcional, ejecutar antes de release
docker run --rm -t owasp/zap2docker-stable zap-baseline.py -t http://localhost:3000 -r zap-report.html
```

Cualquier hallazgo CRITICAL o HIGH bloquea el merge. Ver `docs/OWASP.md` seccion "Matriz de severidad" para SLA.

## 8. Troubleshooting

| Síntoma | Causa probable | Solución |
|---------|----------------|----------|
| `supabase start` falla en Linux | Docker daemon no accesible | `sudo systemctl start docker` y reintentar. |
| `tsc --noEmit` con errores de tipos faltantes | Dependencias no instaladas | `pnpm install` en la raíz (workspaces). |
| `next-pwa` no genera SW | Modo `dev` deshabilita SW por defecto | Confirmar con `pnpm build && pnpm start`. |
| `updateSession` rompe el request | Cookie `supabase-auth-token` mal configurada | Limpiar cookies del navegador; revisar `middleware.ts`. |
| Migraciones duplicadas | Hashes cambiados tras edición | `supabase db reset` (borra datos). En producción: nueva migración aditiva. |

## 9. Despliegue

### Opción A — Cloud (Vercel + Supabase managed)

1. Crear proyecto en [supabase.com](https://supabase.com).
2. `supabase link --project-ref <ref>`.
3. `supabase db push`.
4. `supabase functions deploy <fn>` por cada función.
5. Crear proyecto en Vercel apuntando a `apps/web/`.
6. Configurar `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` en Vercel.

### Opción B — On-premise (RNF29/RNF30)

1. `corepack enable && corepack prepare pnpm@9.15.9 --activate`.
2. `docker compose up -d` con el compose generado por Supabase.
3. `pnpm --filter web build && pnpm --filter web start` detrás de Nginx.
4. Backups: `pg_dump` diario + WAL archiving (RNF12).

## 10. Próximos pasos

Cuando termine de validar este scaffold:

1. Correr `sdd-init` para detectar el stack y persistir contexto SDD.
2. Crear la primera feature mediante el flujo SDD.
3. Iterar `proposal → spec → design → tasks → apply → verify → archive`.
