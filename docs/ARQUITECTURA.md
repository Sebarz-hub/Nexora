# Arquitectura NEXORA

> Documento vivo. Describe la arquitectura técnica del sistema NEXORA y mapea cada requisito (RF/RNF) a su implementación concreta (tabla, política RLS, Edge Function).

## 1. Visión general

NEXORA es una **PWA Next.js** que consume una **API única Supabase** (Postgres + Auth + Storage + Edge Functions). No hay servidor de aplicación propio: la lógica de negocio vive en tres lugares coordinados:

| Lugar | Responsabilidad |
|-------|-----------------|
| **Postgres** | Datos, integridad, transacciones, RLS, vistas materializadas para reportes |
| **Edge Functions (Deno)** | Tareas con efectos cruzados (RN3 solapamientos), generación de reportes pesados (RNF08), integraciones externas |
| **Next.js (App Router)** | UI server-rendered, formularios server actions, autenticación por cookies, PWA instalable |

## 2. Diagrama lógico

```mermaid
flowchart TB
  subgraph Cliente
    UI["PWA Next.js 14\n(App Router + shadcn/ui)"]
    SW["Service Worker\n(next-pwa)"]
  end

  subgraph Supabase
    AUTH["Supabase Auth\n(GoTrue)"]
    PG[("Postgres 15\n+ RLS + Vistas")]
    STG["Supabase Storage\n(evidencias, PDFs)"]
    EF["Edge Functions\n(Deno)"]
  end

  UI -- "HTTPS\ncookies HttpOnly" --> AUTH
  UI -- "REST / PostgREST" --> PG
  UI -- "REST" --> EF
  EF -- "service_role\n(omite RLS)" --> PG
  EF --> STG
  AUTH -- "FK auth.uid()" --> PG
  SW -.caché.-> UI
```

## 3. Diagrama físico (deploy agnóstico)

**Opción A — Cloud (Vercel + Supabase managed)**

```
[Usuario] → CDN Vercel → Vercel (Next.js SSR/PWA)
                         ↓ fetch
                  Supabase Cloud (Postgres, Auth, Edge)
```

**Opción B — On-premise (RNF29/RNF30, datos sensibles de la institución)**

```
[Usuario] → Nginx (TLS) → Docker: Next.js standalone
                          ↓
                       Docker: Supabase self-hosted (Postgres + GoTrue + Edge Runtime)
```

Las Edge Functions y migraciones SQL son **idénticas** en ambas opciones — solo cambia el runtime.

## 4. Capas

### 4.1 Cliente (Next.js)

- **Server Components** por defecto; Client Components solo cuando hay estado o eventos.
- **Route groups** `(auth)` y `(dashboard)` separan layouts.
- **PWA** vía `@ducanh2912/next-pwa`: manifest, service worker, runtime caching para assets estáticos y fallback offline en rutas de solo-consulta (RNF16, RNF18).
- **i18n prep** (RNF20): estructura de carpetas y strings en `es-CO` desde el día uno; futura internacionalización con `next-intl` sin reescritura.
- **WCAG 2.1 AA** (RNF19): contraste, foco visible, semántica HTML, validación accesible vía `react-hook-form` + zod.

### 4.2 API (Supabase)

- **Postgres 15**: motor único. Datos relacionales + JSONB para extensiones (metadatos de evidencia).
- **RLS** (Row Level Security): cada política codifica el rol/acción. Una sola fuente de verdad para permisos.
- **PostgREST**: genera automáticamente endpoints REST desde el esquema Postgres; consumido por el cliente con `@supabase/supabase-js`.
- **Edge Functions (Deno)**: código bajo `supabase/functions/` para lógica que no puede ir a SQL:
  - `validar-reserva` (RN3 — solapamientos): chequeo transaccional con `tstzrange && tstzrange`.
  - `finalizar-reservas-vencidas` (RN8): invocada por cron (pg_cron o GitHub Actions) cada N minutos.
  - `aprobar-reserva-externa` (RF24, RN4): workflow con notificación al solicitante.
  - `reporte-ocupacion`, `reporte-inventario`, `reporte-novedades` (RF26/27/28): agregaciones pesadas materializadas en vistas; la Edge Function solo orquesta + cachea.
  - `exportar-pdf`, `exportar-excel` (RF30): generan artefactos al Storage.

### 4.3 Código compartido

- `apps/web/lib/validations/*.ts`: esquemas **zod** reutilizados en cliente (UX) y servidor (defensa en profundidad).
- `apps/web/types/database.types.ts`: tipos generados por `supabase gen types typescript` (placeholder en el scaffold).
- `supabase/functions/_shared/`: cliente admin Deno + helpers CORS.

## 5. Decisiones arquitectónicas (estilo ADR)

### ADR-001 — Supabase-only (no Express)

**Contexto.** Necesitamos un backend con auth, DB relacional, storage y funciones serverless.

**Decisión.** Supabase managed o self-hosted. **Sin** Express/Fastify adicional.

**Razones.**
1. **Cero costo** en el tier gratuito: 500 MB Postgres, 50 k MAU, 500 k invocaciones/mes a Edge Functions.
2. **RLS elimina duplicación** de lógica de autorización: una política sirve a REST directo y a Edge Functions.
3. **Edge Functions en Deno**: arranque frío < 50 ms, despliegue atómico, sin administrar contenedores.
4. **Postgres 15 nativo**: `tstzrange` para RN3, vistas materializadas para RNF08, FTS gratis.

**Consecuencias.**
- Lógica transaccional compleja debe ir a SQL (preferido) o a una Edge Function con `service_role`.
- No hay endpoint GraphQL nativo — aceptable porque REST + RLS cubre todos los CU.

### ADR-002 — PWA (no app nativa)

**Contexto.** Usuarios docentes/rectores en campo (aulas, auditorios); necesitan agendar y consultar sin fricción.

**Decisión.** PWA instalable con service worker.

**Razones.**
- Una sola base de código (RNF18 mantenimiento).
- Instalación sin tienda (RNF29 instituciones con MDM restrictivo).
- Modo consulta offline (RNF16): service worker cachea listados.
- Push notifications vía Supabase + Web Push cuando se necesite (futuro).

**Limitaciones aceptadas.** Sin Bluetooth/NFC (no requeridos en RF). Las novedades con foto se suben al volver online (RNF25).

### ADR-003 — Monolito modular (no microservicios)

**Contexto.** 5 módulos de dominio claramente delimitados.

**Decisión.** Un único proceso Next.js + un único cluster Postgres.

**Razones.**
- Cohesión de datos: reservas → espacio → inventario → novedad comparten FKs y necesitan transacciones.
- Red de llamadas entre módulos colapsa: si fueran microservicios habría que duplicar transacciones distribuidas.
- Despliegue atómico (RNF11 99 % uptime requiere rollback rápido).
- El "límite de módulo" se respeta a nivel de carpeta, route group y RLS — sin overhead de red.

### ADR-004 — TypeScript estricto + Zod en el límite

**Contexto.** Seguridad de tipos y validación de entrada.

**Decisión.**
- `strict: true`, `noUnusedLocals: true`, `noUncheckedIndexedAccess: true`.
- Zod en todos los formularios (cliente) y en cada Edge Function antes de tocar DB.

## 6. Mapa módulo → implementación

| Módulo | Tablas | RLS dominante | Edge Functions | RF cubiertos |
|--------|--------|---------------|----------------|--------------|
| M1 Usuarios y acceso | `auth.users`, `public.perfiles`, `public.sesiones` | admin CRUD; usuario ve solo su perfil | — | RF01, RF02, RF03, RF04, RF05, RF06 |
| M2 Espacios | `public.espacios` | admin CRUD; resto SELECT activos | — | RF07, RF08, RF09, RF10, RF11, RF12, RF13 |
| M3 Inventario | `public.inventario_items`, `public.inventario_historial` | admin CRUD; docente SELECT | `reporte-inventario` | RF14, RF15, RF16, RF17, RF18, RF19, RF20 |
| M4 Reservas | `public.reservas`, `public.novedades`, `public.notificaciones` | ver RBAC detallado | `validar-reserva`, `finalizar-reservas-vencidas`, `aprobar-reserva-externa` | RF21, RF22, RF23, RF24, RF25 |
| M5 Reportes | Vistas `vw_*` + `public.configuracion_sistema` | SELECT para rector/admin | `reporte-ocupacion`, `reporte-novedades`, `exportar-pdf`, `exportar-excel` | RF26, RF27, RF28, RF29, RF30 |

## 7. Mapa RF → CU → tabla → policy → edge function

| RF | CU | Tabla(s) | Policy | Edge Function | Notas |
|----|----|----------|--------|---------------|-------|
| RF01 | CU01 | `perfiles` | admin inserta | — | alta manual o invitación |
| RF04 | CU04 | `perfiles`, `auth.users` | — | — | cambio de rol por admin |
| RF11 | CU11 | `reservas` | usuario INSERT propia | `validar-reserva` (RN3) | chequeo `tstzrange` |
| RF13 | CU13 | `reservas` | usuario actualiza propia | — | cancelación |
| RF23 | CU23 | `reservas` | sistema UPDATE | `finalizar-reservas-vencidas` (RN8) | cron N min |
| RF24 | CU24 | `reservas` | externo INSERT (pendiente) | `aprobar-reserva-externa` (RN4) | notificación |
| RF26 | CU26 | `vw_ocupacion_espacios` | rector/admin SELECT | `reporte-ocupacion` | RNF08 < 10 s |
| RF27 | CU27 | `vw_estado_inventario` | rector/admin SELECT | `reporte-inventario` | RNF24 cobertura |
| RF28 | CU28 | `vw_novedades` | rector/admin SELECT | `reporte-novedades` | filtros por fecha |
| RF30 | CU30 | Storage bucket `reportes/` | — | `exportar-pdf`, `exportar-excel` | descarga firmada |

## 8. Atributos de calidad (no funcionales)

- **RNF07 — 200 concurrentes**: connection pooling vía Supavisor + materialized views refrescadas por cron.
- **RNF08 — reportes < 10 s**: vistas materializadas refrescadas cada 15 min; índice GiST sobre `tstzrange`.
- **RNF11 — 99 % uptime**: deploy atómico Vercel + Supabase multi-AZ.
- **RNF12 — backups diarios**: gestionados por Supabase (point-in-time recovery 7 días tier pro).
- **RNF14 — concurrencia**: `BEGIN; SELECT … FOR UPDATE` en Edge Function `validar-reserva` + índice GiST.
- **RNF16 — responsiva**: Tailwind breakpoints; layout mobile-first.
- **RNF18 — español + i18n prep**: copy en `es-CO`; claves centralizadas en `lib/i18n/` (futuro `next-intl`).
- **RNF19 — WCAG 2.1 AA**: contraste ≥ 4.5:1, foco visible, ARIA, navegación por teclado. Audit skill `audit` recomendada pre-release.
- **RNF24 — 70 % cobertura**: Vitest con `@vitest/coverage-v8`; gate en CI para `lib/reservas/**` e `lib/inventario/**`.
- **RNF27 — API REST documentada**: PostgREST autoexpuesto; OpenAPI generado vía `supabase gen docs`.
- **RNF29/RNF30 — agnóstico deploy**: misma imagen Docker; script `scripts/dev.sh` único.