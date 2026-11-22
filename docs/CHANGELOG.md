# Changelog — NEXORA

> Registro cronológico de cambios significativos del proyecto. Toda tarea significativa debe dejar entrada acá antes de cerrarse (ver Sección 2 de [[REGLAS_IMPORTANTES]]). Sin actualizar el changelog, la tarea no está completa.
>
> Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). Versionado [SemVer](https://semver.org/lang/es/).

---

## [Unreleased]

### Added — 2026-07-21

- **[security] Documento OWASP Top 10:2025 compliance completo en `/docs/OWASP.md`.** Cubre A01-A10 (Broken Access Control, Security Misconfiguration, Software Supply Chain Failures, Cryptographic Failures, Injection, Insecure Design, Authentication Failures, Software or Data Integrity Failures, Security Logging and Alerting Failures, Mishandling of Exceptional Conditions) con tabla de mitigaciones implementadas, gaps pendientes (severidad HIGH/MEDIUM/LOW), referencia a REGLAS_IMPORTANTES.md y comandos de verificacion manual. Incluye mapeo contra OWASP ASVS 4.0 nivel 2, pipeline de verificacion (gitleaks, pnpm audit, OWASP ZAP, Lighthouse), matriz de severidad, protocolo obligatorio para agentes, y formato `[security][A0X]` para entradas de changelog. Refs A01-RLS en `00000000000009_rls_policies.sql`, A03-Reglas 14.1-14.5 de REGLAS_IMPORTANTES, A04-RNF01/RNF04, A07-RNF02/RNF03.

### Added — 2026-07-20

- **Regla 14.5 en `REGLAS_IMPORTANTES.md` — Adaptación Automática `npm → pnpm` (OBLIGATORIO para todo agente).** Mapeo completo de comandos (`npm install` → `pnpm install`, `npx <pkg>` → `pnpm dlx <pkg>`, `npm run <x> --workspace=<pkg>` → `pnpm --filter <pkg> <x>`, etc.) y protocolo de detección/adaptación/bloqueo sin excepciones. Aplica a orquestador, sub-agents, executors SDD, scripts y docs. Ver ADR-004 en `docs/MAPA_MAESTRO.md`.
- **MCP de Supabase configurado en `~/.config/opencode/opencode.json`.** Bloque `mcp.supabase` con `type: remote`, `url: https://mcp.supabase.com/mcp?project_ref=fllddzpumpoyrflzfadj`, `enabled: true`. OAuth completado vía `opencode mcp auth supabase`. No se instalaron skills globales con `npx` (regla 14.5); se documenta uso del MCP a mano en `docs/STACK.md` y `docs/DEVELOPMENT.md` cuando corresponda.
- **README.md completo reescrito** con estructura estilo Lookitry: badges shields.io para todo el stack, logo placeholder con badge SVG, diagrama de arquitectura mermaid, secciones Pitch/Value Proposition, Stack tecnologico, Modulos funcionales, Reglas de negocio implementadas, Estructura del repositorio, Inicio rapido con tabla de requisitos, Scripts disponibles, Reglas y convenciones, Tabla de documentacion. Sin emojis. Iconografia via `lucide-react`.
- **Regla de comentarios directos agregada a `REGLAS_IMPORTANTES.md` Seccion 13.** Define que los comentarios deben ser directos y con proposito, evitando comentarios que explican lo obvious. Solo justificar decisiones no obvias, advertencias de efecto colateral o contexto de negocio. Código auto-explicativo como prioridad.

### Added — 2026-07-20 (previo)

- **Scaffold base del proyecto NEXORA** (`apps/web/`, `supabase/`, `docs/`, `scripts/`, configuración raíz). Incluye:
  - App Next.js 14 (App Router) con TypeScript estricto, Tailwind, shadcn/ui embebido, PWA vía `next-pwa`, middleware de sesión Supabase.
  - 10 migraciones SQL: `init`, `roles_y_permisos`, `usuarios`, `espacios`, `inventario`, `reservas` (con `EXCLUDE USING gist` para RN3), `novedades`, `sesiones`, `reportes_vistas`, `rls_policies`.
  - 8 Edge Functions Deno (stubs con TODO): `validar-reserva`, `finalizar-reservas-vencidas`, `aprobar-reserva-externa`, `reporte-ocupacion`, `reporte-inventario`, `reporte-novedades`, `exportar-pdf`, `exportar-excel`.
  - 5 documentos técnicos en español: [[ARQUITECTURA]], [[STACK]], [[ESTRUCTURA]], [[RBAC]], [[DEVELOPMENT]].
  - Scripts `scripts/dev.sh` y `scripts/setup.sh` con guard `command -v pnpm`.
- **`/REGLAS_IMPORTANTES.md`** adaptado del proyecto Lookitry a NEXORA: reglas de git, documentación viva, blindaje de ingeniería, RLS, Edge Functions, testing RNF24, workflow SDD, refactorización por tamaño (600 líneas), anti-duplicación de código, y Sección 14 sobre gestión segura de dependencias (pnpm@9.15.9 obligatorio, npm prohibido por supply chain attacks).
- **`/docs/MAPA_MAESTRO.md`** como índice navegable del proyecto (identidad, módulos, actores, reglas de negocio, stack, estructura, ADRs, estado, convenciones).
- **`/docs/CHANGELOG.md`** (este archivo) para cerrar el link wiki pendiente en [[REGLAS_IMPORTANTES]].
- **`/pnpm-workspace.yaml`** con `packages: ['apps/*']`.
- **`/.npmrc` y `apps/web/.npmrc`** con `shamefully-hoist=true` para compatibilidad con TypeScript paths.

### Changed — 2026-07-20

- **`/package.json`** — `packageManager: pnpm@9.15.9`, `engines.pnpm: 9.15.9`, todos los scripts cambiados de `npm run ... --workspace` a `pnpm --filter web <cmd>`.
- **`/scripts/setup.sh`** y **`/scripts/dev.sh`** — `npm install` → `pnpm install --frozen-lockfile`, guards `command -v pnpm` con mensaje de corepack.
- **`/docs/DEVELOPMENT.md`** — prerrequisitos, scripts y tabla de comandos migrados a pnpm. Sección "Sobre pnpm" remite a Sección 14 de `REGLAS_IMPORTANTES.md`.
- **`/docs/ESTRUCTURA.md`** — árbol actualizado con `pnpm-workspace.yaml` y `.npmrc`.
- **`/docs/STACK.md`** — nueva sección "Gestor de Paquetes" justificando pnpm@9.15.9.
- **`/apps/web/README.md`** — `npm install` → `pnpm install`; `npm run X` → `pnpm X`; `npx shadcn-ui add` → `pnpm dlx shadcn-ui@latest add`.
- **`/apps/web/playwright.config.ts`** — `webServer.command` cambiado a `pnpm dev`.
- **`/.gitignore`** — añadido `pnpm-debug.log*` (se mantiene `npm-debug.log*` para compatibilidad).

### Known Issues — 2026-07-20

- `pnpm install` no se ejecutó todavía. La primera validación real de TypeScript/compilación queda pendiente.
- `apps/web/public/icons/icon-192.png`, `icon-512.png`, `icon-maskable.png` son placeholders de texto plano. Antes del primer build de producción requieren reemplazo por PNGs reales.
- `supabase/seed.sql` referencia el UUID `00000000-0000-0000-0000-000000000001` para el perfil admin placeholder. Antes del primer login real, crear el usuario en Supabase Auth y ajustar el UUID.
- La Edge Function `validar-reserva` referencia una RPC `reservas_solapa` aún no migrada. Implementarla cuando se aborde la tarea SDD de RN3.
- `apps/web/lib/hooks/use-toast.ts` no está conectado a un componente `<Toaster />` real. Suficiente como stub; integrar Radix Toast cuando se quiera UX completa.

---

## Próximo lanzamiento

**[0.1.0]** — primera versión funcional del Módulo 1 (Gestión de Usuarios y Acceso, RF01–RF06) vía SDD.

---

**Formato de cada entrada:**

```
### Added|Changed|Fixed|Removed|Deprecated — YYYY-MM-DD
- **Breve descripción del cambio.** Motivo o contexto. Archivos afectados.
```

**Mantenedores:** Equipo ADSO 36 — julio 2026.
