# Stack NEXORA — decisiones y tradeoffs

> Cada elección técnica con su justificación y la alternativa descartada.

## Frontend — Next.js 14+ (App Router)

**Versión objetivo:** Next 14.2.x LTS.

**Por qué App Router y no Pages Router / SPA pura:**

| Capacidad | App Router | Pages Router | SPA pura (Vite) |
|-----------|:----------:|:------------:|:---------------:|
| React Server Components | ✅ | ❌ | ❌ |
| Streaming / Suspense nativo | ✅ | parcial | ❌ |
| Metadata API (SEO/PWA) | ✅ | parcial | manual |
| Server Actions (mutaciones) | ✅ | parcial | manual |
| Middleware unificado | ✅ | ✅ | ❌ |

Para NEXORA los dashboards son mixtos (consulta + mutación), y el PWA se beneficia del service worker manejado por `next-pwa` integrado con el build de Next.

**Tradeoff aceptado:** el App Router aún está madurando; se mantienen las características experimentales al mínimo y se prioriza Stable.

## Backend — Supabase-only (sin Express)

**Decisión:** No hay servidor Node/Express propio. Toda la API sale de Supabase.

**Razones concretas:**

1. **Costo.** El tier gratuito de Supabase ofrece:
   - 500 MB Postgres.
   - 50 000 MAU en Auth.
   - 1 GB Storage.
   - 500 000 invocaciones/mes a Edge Functions.
   Suficiente para piloto institucional (RNF29 on-premise sigue siendo opción).
2. **RLS = autorización única.** Definimos políticas en SQL; se aplican automáticamente a PostgREST, a Realtime y a Edge Functions que usen el cliente del usuario. Si añadiéramos Express, tendríamos que reimplementar las reglas en middleware Node → bug-prone.
3. **Edge Functions en Deno.** Arranque frío < 50 ms en el tier pagado. Ideales para `validar-reserva` (RN3), `finalizar-reservas-vencidas` (RN8), generación de reportes (RNF08).
4. **Postgres 15** con tipos nativos que necesitamos:
   - `tstzrange` + índice GiST → RN3 (solapamientos) en O(log n).
   - `jsonb` para metadatos extensibles (evidencias, configuración).
   - `pg_cron` para RN8.
   - `pgcrypto` + `uuid-ossp` para PKs.

**Alternativas evaluadas:**

- **Express + Prisma + JWT propio:** + control total, − duplicación de reglas de auth, − costo de mantener infra, − RLS no es nativo.
- **NestJS + TypeORM:** − lo mismo, + opinionated framework que no necesitamos.
- **Firebase:** − sin SQL relacional (RN3 requiere transacciones ACID).

## Gestor de Paquetes

| Aspecto | Decisión |
|---------|----------|
| Gestor | pnpm (obligatorio) |
| Versión fija | pnpm@9.15.9 (declarada en `packageManager` y `engines`) |
| Node soportado | ≥ 20 |
| Versionado | corepack (`corepack prepare pnpm@9.15.9 --activate`) |
| Lockfile | pnpm-lock.yaml trackeado en Git |

### Por qué pnpm y no npm

NPM está prohibido en NEXORA por los ataques de cadena de suministro registrados en mayo de 2026 (Mini Shai-Hulud y PromptMink). El cliente oficial de NPM ejecutó scripts maliciosos en fases de preinstalación, comprometiendo secretos y llaves SSH en múltiples repositorios.

pnpm ofrece además:

- **Almacén content-addressable**: reduce consumo de disco en monorepos al no duplicar dependencias entre proyectos.
- **Workspaces declarados** en `pnpm-workspace.yaml` (`packages: ['apps/*']`).
- **`shamefully-hoist=true`** en `apps/web/.npmrc` y `.npmrc` raíz para aplanar `node_modules` y mantener compatibilidad con los `paths` de TypeScript en tiempo de compilación.
- **Versiones fijas**: impide que pnpm 11 sea requerido accidentalmente (requiere Node 22.13).

Antes de agregar cualquier librería nueva, valide en [Socket.dev](https://socket.dev) para descartar telemetría oculta, scripts de preinstalación o accesos de red no declarados.

## Testing — Vitest + Playwright

### Vitest (unit + integration)

**Por qué Vitest y no Jest:**

- **ESM nativo** — Next.js 14 usa ESM, Jest todavía requiere Babel/TS-jest con workarounds.
- **JSDOM integrado** — `@vitest/ui` + `jsdom` listos para componentes.
- **Un solo config** para unit e integration; mismo runner, mismo reporter.
- **Más rápido** en watch mode (esbuild-based).

### Playwright (E2E)

**Por qué Playwright y no Cypress:**

- **Multi-browser real** (Chromium, Firefox, WebKit) sin Electron.
- **Traces + video + screenshots** nativos en fallos.
- **Paralelización** madura y consistente en CI.
- **Auto-wait** más robusto frente a SPAs con transiciones.

## UI — Tailwind CSS + shadcn/ui

- **Costo cero.** shadcn no es una dependencia, son archivos en `components/ui/`.
- **Ownership del código.** Si mañana Tailwind desaparece, migramos a CSS modules — el código de los componentes es nuestro.
- **Sin vendor lock-in.** No compramos Material UI / Chakra / Ant.

**Radix UI** subyacente da accesibilidad WCAG 2.1 AA out-of-the-box (RNF19).

## ORM / tipos — `@supabase/supabase-js` + tipos generados

- **`@supabase/supabase-js`** con **generación de tipos** vía `supabase gen types typescript`.
- Tipos generados aterrizan en `apps/web/types/database.types.ts` (placeholder en scaffold).
- En el cliente, queries se tipan con `Database['public']['Tables']['reservas']['Row']`.

## PWA — `@ducanh2912/next-pwa`

**Por qué este wrapper y no el plugin original de `next-pwa`:**

- Mantenimiento activo (Workbox v7+).
- Soporte de Next 14 App Router.
- Manifest runtime caching configurable.

## Estado y datos

- **Server Components** para lectura.
- **Server Actions** para mutaciones simples (crear reserva, registrar novedad).
- **Edge Functions** para mutaciones que cruzan tablas (validar reserva + notificar).
- **TanStack Query** solo si una vista necesita sincronización en tiempo real (futuro, RF25 notificaciones push).

## Validación — Zod

- Esquemas en `apps/web/lib/validations/*.ts`.
- Reutilizados en formularios (mensajes en español, RNF18) y en Edge Functions (defensa en profundidad).

## Resumen

| Capa | Tecnología | Versión | Licencia |
|------|-----------|---------|----------|
| Frontend | Next.js | 14.2.x | MIT |
| Lenguaje | TypeScript | 5.4.x | Apache-2.0 |
| Estilos | Tailwind CSS | 3.4.x | MIT |
| Componentes | Radix UI + shadcn | latest | MIT |
| Backend | Supabase | cloud/self-host | Apache-2.0 |
| DB | Postgres | 15 | PostgreSQL |
| Edge runtime | Deno | 1.45+ | MIT |
| Tests unit | Vitest | 1.6.x | MIT |
| Tests E2E | Playwright | 1.45.x | Apache-2.0 |
| Validación | Zod | 3.23.x | MIT |
| PWA | @ducanh2912/next-pwa | 10.x | MIT |
## Paleta de diseno (Design Tokens)

| Token | Hex | HSL | Uso |
|-------|-----|-----|-----|
| Nexora Blue (Primary) | `#1E40AF` | `225 76% 40%` | Identidad, headings, CTAs primarios |
| Tecno Teal (Primary) | `#0D9488` | `173 84% 32%` | Componentes secundarios, badges |
| Smart Amber (Accent) | `#F59E0B` | `38 95% 53%` | Acentos, highlights, CTAs secundarios |
| Cloud Gray (Background) | `#F3F4F6` | `220 14% 96%` | Fondos, secciones, contrastes suaves |
| Slate Gray (Text) | `#6B7280` | `220 9% 46%` | Texto secundario, metadata |

**Implementacion:**

- Variables CSS en `apps/web/app/globals.css` bajo `:root` (formato HSL shadcn).
- Tokens extendidos en `apps/web/tailwind.config.ts` con nombres `nexora-blue`, `tecno-teal`, `smart-amber`, `cloud-gray`, `slate-gray`.
- Mapeo a roles shadcn/ui:
  - `primary` <- Nexora Blue
  - `secondary` <- Tecno Teal
  - `accent` <- Smart Amber
  - `muted` / `background` <- Cloud Gray
  - `muted-foreground` / texto secundario <- Slate Gray
