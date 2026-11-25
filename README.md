<div align="center">

<img src="./public/nexora.png" alt="NEXORA Logo" width="200"/>

# NEXORA

**Automatizacion Inteligente para Infraestructuras Educativas Modernas**

[![Next.js](https://img.shields.io/badge/Next.js-14-1E40AF?logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-1E40AF?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-0D9488?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-0D9488?logo=supabase&logoColor=white)](https://supabase.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-1E40AF?logo=postgresql&logoColor=white)](https://postgresql.org/)
[![Deno](https://img.shields.io/badge/Deno-Edge_Functions-F59E0B?logo=deno&logoColor=white)](https://deno.com/)
[![Vitest](https://img.shields.io/badge/Vitest-Testing-0D9488?logo=vitest&logoColor=white)](https://vitest.dev/)
[![Playwright](https://img.shields.io/badge/Playwright-E2E-F59E0B?logo=playwright&logoColor=white)](https://playwright.dev/)
[![ISO](https://img.shields.io/badge/ISO_IEC_25010-Quality-1E40AF)](https://iso25000.com/index.php/normas/iso-iec-25010)
[![pnpm](https://img.shields.io/badge/pnpm-9.15.9-F59E0B?logo=pnpm&logoColor=white)](https://pnpm.io/)

Sistema de gestion de espacios academicos, inventario institucional, reservas y reportes para instituciones educativas. Desarrollado con 30 requisitos funcionales, 30 no funcionales y 30 casos de uso bajo la norma ISO/IEC 25010.

</div>

---

## Pitch y propuesta de valor

NEXORA es una plataforma multiplataforma (web + PWA) disenada para centralizar la administracion de los recursos fisicos de instituciones educativas: aulas, laboratorios, auditorios, equipos y mobiliario.

El sistema permite a docentes y usuarios autorizados consultar la disponibilidad de espacios en tiempo real, realizar reservas de manera rapida y segura, visualizar el inventario antes de utilizar un ambiente y reportar novedades. Los administradores cuentan con herramientas para supervisar el uso de la infraestructura, gestionar usuarios y generar reportes e indicadores para la toma de decisiones.

Transforma la administracion institucional reemplazando procesos manuales por procedimientos automatizados que mejoran la organizacion, reducen errores operativos y aumentan la eficiencia en la utilizacion de los recursos disponibles.

---

## Paleta de diseno

| Token | Hex | Uso |
|-------|-----|-----|
| **Nexora Blue** (Primary) | `#1E40AF` | Identidad, headings, badges principales, CTAs primarios |
| **Tecno Teal** (Primary) | `#0D9488` | Componentes secundarios, badges de stack tecnologico |
| **Smart Amber** (Accent) | `#F59E0B` | Acentos, highlights, CTAs secundarios, badges de calidad |
| **Cloud Gray** (Background) | `#F3F4F6` | Fondos, secciones, contrastes suaves |
| **Slate Gray** (Text) | `#6B7280` | Texto secundario, metadata, descripciones |

---

## Arquitectura del sistema

```mermaid
graph TD;
    A["Cliente Web / PWA"] -->|"HTTPS"| B("Frontend: Next.js 14 App Router")
    B -->|"Server Actions / Route Handlers"| C("Supabase Edge Functions: Deno")
    B -->|"RLS + Policies"| D[("PostgreSQL 15")]
    B -->|"Auth + Sessions"| E[("Supabase Auth")]
    C -->|"Validacion RN3 (Solapamiento reservas)"| D
    C -->|"Auto-finalizacion Reservas vencidas RN8"| D
    C -->|"Reportes y exportacion RF26-RF30"| D
    C -->|"Aprobacion reservas externas RN4"| D
    E -->|"JWT + Cookies HTTP-only"| B
    D -->|"Notificaciones automaticas RN9"| E
```

### Capas de la solucion

| Capa | Tecnologia | Responsabilidad |
|------|-----------|-----------------|
| Presentacion | Next.js 14 (App Router) + Tailwind + shadcn/ui | UI responsiva, PWA, modo offline consulta |
| Validacion cliente | Zod + React Hook Form | Validacion de formularios antes de enviar |
| API - Logica transaccional | Supabase Edge Functions (Deno) | Reservas, validacion RN3, cron RN8, reportes |
| Datos | PostgreSQL 15 (Supabase) | Esquema, RLS, constraints, vistas |
| Autorizacion | RLS policies | Control de acceso por rol en base de datos |
| Autenticacion | Supabase Auth | JWT, sesiones, recuperacion de contrasena |
| Testing | Vitest + Playwright | Unit/integration (70% en reservas/inventario) |

---

## Stack tecnologico

### Frontend

- **Framework:** Next.js 14.2+ (App Router, Server Components, Streaming)
- **Lenguaje:** TypeScript 5.6 (`strict: true`, `noUncheckedIndexedAccess: true`)
- **Estilos:** Tailwind CSS 3.4 + shadcn/ui (componentes Radix)
- **PWA:** `next-pwa` con Workbox runtime caching e instalacion como app
- **Iconografia:** `lucide-react` (sin emojis, SVG)

### Backend

- **Base de datos:** PostgreSQL 15 (Supabase) con RLS habilitado
- **Auth:** Supabase Auth (JWT + HTTP-only cookies)
- **Funciones serverless:** Supabase Edge Functions (Deno, cold start <50ms)
- **Validacion:** Zod (esquemas compartidos cliente/servidor)

### Testing y calidad

- **Unit/Integration:** Vitest + `@vitest/coverage-v8`
- **E2E:** Playwright (chromium, firefox, webkit)
- **Cobertura minima:** 70% en modulos de reservas e inventario (RNF24)

---

## Modulos funcionales

| # | Modulo | Requisitos | Descripcion |
|---|--------|-----------|-------------|
| M1 | Gestion de Usuarios y Acceso | RF01-RF06 | Registro, autenticacion, roles, permisos, historial de sesiones |
| M2 | Gestion de Espacios | RF07-RF13 | Aulas, laboratorios, auditorios; consulta disponibilidad |
| M3 | Gestion de Inventario | RF14-RF20 | Equipos, mobiliario, novedades, trazabilidad historial |
| M4 | Gestion de Reservas | RF21-RF25 | Solicitud, validacion RN3, aprobacion externo RN4, auto-finalizacion RN8 |
| M5 | Reportes y Seguimiento | RF26-RF30 | Ocupacion, inventario, novedades, dashboard RF29, exportacion PDF/XLSX |

---

## Reglas de negocio implementadas

| Regla | Descripcion | Capa |
|-------|-------------|------|
| RN3 | Un espacio no puede tener reservas solapadas en fecha/hora | `EXCLUDE USING gist` + Edge Function `validar-reserva` |
| RN4 | Reservas de externos requieren aprobacion admin | Edge Function `aprobar-reserva-externa` |
| RN8 | Reservas vencidas se finalizan automaticamente | Edge Function `finalizar-reservas-vencidas` (cron) |
| RN9 | Notificaciones al generar/cancelar reserva o registrar novedad | Trigger + tabla `notificaciones` |
| RN10 | Reportes solo para admin y directivos | RLS en vistas de reporte |

---

## Estructura del repositorio

```
nexora_proyectofinal/
|
+- apps/
|   +- web/                    # Next.js 14 (App Router, PWA)
|       +- app/                # (auth), (dashboard) + modulos
|       +- components/         # ui/ (shadcn) + layout/ + modulos
|       +- lib/
|           +- supabase/       # client.ts, server.ts, middleware.ts
|           +- validations/    # esquemas Zod en espanol
|           +- utils.ts        # helpers cn(), formatFecha()
|       +- hooks/              # useToast y personalizados
|       +- types/             # database.types.ts (generado por CLI)
|       +- tests/             # unit/ + e2e/
|       +- public/             # icons/ (PNG placeholder), manifest
|       +- configs            # tsconfig, tailwind, vitest, playwright
|
+- supabase/
|   +- migrations/             # 10 archivos SQL: init, roles, usuarios,
|                              # espacios, inventario, reservas (gist),
|                              # novedades, sesiones, reportes_vistas,
|                              # rls_policies
|   +- functions/             # 8 Edge Functions Deno (stubs)
|   |   +- _shared/           # cors.ts, supabase.ts, types.ts
|   |   +- validar-reserva/
|   |   +- finalizar-reservas-vencidas/
|   |   +- aprobar-reserva-externa/
|   |   +- reporte-ocupacion/
|   |   +- reporte-inventario/
|   |   +- reporte-novedades/
|   |   +- exportar-pdf/
|   |   +- exportar-excel/
|   +- seed.sql               # datos minimos para desarrollo
|   +- config.toml            # Supabase CLI
|
+- docs/
|   +- Sistema_Gestion_Recursos_Institucionales.docx.md
|   +- ARQUITECTURA.md        # ADRs, diagramas, mapa RF->tabla
|   +- STACK.md               # Justificacion de cada tecnologia
|   +- ESTRUCTURA.md          # Arbol del repo
|   +- RBAC.md                # Matriz roles x RF + extractos RLS
|   +- DEVELOPMENT.md         # Setup local, scripts, convenciones
|   +- MAPA_MAESTRO.md       # Indice navegable del proyecto
|   +- CHANGELOG.md           # Registro de cambios
|
+- scripts/
|   +- dev.sh                 # supabase start + pnpm --filter web dev
|   +- setup.sh               # bootstrap completo
|
+- public/
|   +- nexora.png             # Logo NEXORA
|   +- paleta.png             # Paleta de colores oficial
|
+- REGLAS_IMPORTANTES.md      # Reglas obligatorias (leer siempre)
```

---

## Inicio rapido (desarrollo)

### Requisitos previos

| Herramienta | Version | Instalacion |
|-------------|---------|-------------|
| Node.js | >=20 | [nodejs.org](https://nodejs.org) |
| pnpm | 9.15.9 | `corepack enable && corepack prepare pnpm@9.15.9 --activate` |
| Supabase CLI | >=1.180 | `brew install supabase/tap/supabase` o `pnpm dlx supabase` |
| Docker | latest | [docker.com](https://docker.com) |

> **Nota:** npm esta prohibido por ataques de cadena de suministro (Mini Shai-Hulud, PromptMink). Usar siempre `pnpm`.

### Configuracion

```bash
# 1) Clonar el repositorio
git clone https://github.com/ummell/nexora_proyecto_final.git
cd nexora_proyectofinal

# 2) Variables de entorno
cp .env.example .env
# Editar .env y completar las credenciales de Supabase y GitHub

# 3) Instalar dependencias y levantar el stack
bash scripts/setup.sh
# O manualmente:
pnpm install --frozen-lockfile
pnpm supabase:start
pnpm supabase:reset
pnpm dev

# 4) Abrir en el navegador
open http://localhost:3000
```

### Scripts disponibles

| Comando | Descripcion |
|---------|-------------|
| `pnpm dev` | Inicia el servidor de desarrollo (puerto 3000) |
| `pnpm build` | Build de produccion Next.js |
| `pnpm start` | Serve del build de produccion |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm test` | Vitest (unit + integration) |
| `pnpm test:unit` | Solo pruebas unitarias |
| `pnpm test:e2e` | Playwright E2E (requiere dev server activo) |
| `pnpm test:coverage` | Coverage V8 (minimo 70% en reservas/inventario) |
| `pnpm supabase:start` | Inicia Supabase local |
| `pnpm supabase:reset` | Reset de base de datos + migraciones + seed |

Documentacion detallada en [`docs/DEVELOPMENT.md`](./docs/DEVELOPMENT.md).

---

## Equipo

<div align="center">

ADSO 36 — SENA

Sebastian Aguirre | Luisa Lozano | Winston Benavides | Sergio Flores | Melissa Montoya | Juan Quiroga | Stiven Ordonez

</div>

---

<div align="center">

**Sistema desarrollado bajo la norma ISO/IEC 25010 — Julio 2026**

</div>