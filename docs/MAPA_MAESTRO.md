---
inclusion: always
---

# Mapa Maestro de Conocimiento — NEXORA

> **Propósito:** Punto de entrada único al proyecto. Todo agente, miembro del equipo o evaluador que arrive al repo debe empezar acá. Indexa la especificación, la arquitectura, los módulos, los requerimientos, las reglas y el estado actual del proyecto.
>
> **Mantenimiento:** Este archivo es _vivo_. Toda vez que se agregue un módulo, una feature, una decisión arquitectónica o un nuevo documento bajo `docs/`, debe actualizarse este índice. Ver `REGLAS_IMPORTANTES.md` Sección 0.1 (Documentación Viva).

---

## 1. Identidad del proyecto

| Atributo | Valor |
|---|---|
| Nombre | NEXORA — Automatización Inteligente para Infraestructuras Modernas |
| Versión | 2.0 |
| Norma aplicada | ISO/IEC 25010 — Calidad del Producto de Software |
| Equipo | Sebastián Aguirre, Luisa Lozano, Winston Benavides, Sergio Flores, Melissa Montoya, Juan Quiroga, Stiven Ordoñez |
| Programa | ADSO 36 |
| Fecha de inicio | Julio 2026 |
| Idioma del código y UI | Español (es-CO neutral) |
| Idioma de los comentarios | Español neutral/profesional |

Especificación completa: [[Sistema_Gestion_Recursos_Institucionales]].

---

## 2. Navegación rápida de documentación

| Documento | Ruta | Qué contiene |
|---|---|---|
| [[REGLAS_IMPORTANTES]] | `/REGLAS_IMPORTANTES.md` | Reglas obligatorias de implementación, git, seguridad, RLS, pnpm, SDD. **Lectura obligatoria al iniciar cualquier sesión.** |
| [[ARQUITECTURA]] | `/docs/ARQUITECTURA.md` | Diagramas lógico y físico, ADRs, mapeo RF → tabla → policy → Edge Function. |
| [[STACK]] | `/docs/STACK.md` | Justificación de cada tecnología elegida y tradeoffs. |
| [[ESTRUCTURA]] | `/docs/ESTRUCTURA.md` | Árbol del repositorio con descripción archivo por archivo. |
| [[RBAC]] | `/docs/RBAC.md` | Matriz roles × requerimientos funcionales + extractos de RLS. |
| [[DEVELOPMENT]] | `/docs/DEVELOPMENT.md` | Setup local, prerrequisitos, scripts, convenciones de commits. |
| [[CHANGELOG]] | `/docs/CHANGELOG.md` |Registro cronológico de cambios. Toda tarea significativa debe dejar entrada. |
| [[Sistema_Gestion_Recursos_Institucionales]] | `/docs/Sistema_Gestion_Recursos_Institucionales.docx.md` | Especificación formal del sistema (30 RF + 30 RNF + 30 CU). |

---

## 3. Módulos funcionales

El sistema se divide en **5 módulos integrados**. Cada módulo tiene su propio set de requerimientos funcionales (RF), casos de uso (CU) y se materializa en tablas PostgreSQL + políticas RLS + componentes Next.js + (cuando aplica) Edge Functions Deno.

| # | Módulo | RF | CU | Carpeta Next.js | Tablas principales | Edge Functions |
|---|---|---|---|---|---|---|
| M1 | Gestión de Usuarios y Acceso | RF01–RF06 | CU01–CU06 | `apps/web/app/(dashboard)/usuarios/` | `perfiles`, `sesiones`, `roles` | — |
| M2 | Gestión de Espacios | RF07–RF13 | CU07–CU13 | `apps/web/app/(dashboard)/espacios/` | `espacios` | `validar-reserva/` |
| M3 | Gestión de Inventario | RF14–RF20 | CU14–CU20 | `apps/web/app/(dashboard)/inventario/` | `inventario_items`, `inventario_historial`, `novedades` | — |
| M4 | Gestión de Reservas | RF21–RF25 | CU21–CU25 | `apps/web/app/(dashboard)/reservas/` | `reservas`, `novedades`, `configuracion_sistema` | `validar-reserva/`, `finalizar-reservas-vencidas/`, `aprobar-reserva-externa/` |
| M5 | Reportes y Seguimiento | RF26–RF30 | CU26–CU30 | `apps/web/app/(dashboard)/reportes/` | vistas `vw_ocupacion_espacios`, `vw_estado_inventario`, `vw_novedades` | `reporte-ocupacion/`, `reporte-inventario/`, `reporte-novedades/`, `exportar-pdf/`, `exportar-excel/` |

Mapa completo RF → tabla → policy → Edge Function: ver sección 5 de [[ARQUITECTURA]].

---

## 4. Actores del sistema

- **Administrador:** configuración global, gestión de usuarios, espacios, inventario, aprobación de reservas externas, reportes.
- **Docente / Profesor:** consulta de espacios, reservas propias, reporte de novedades al finalizar uso.
- **Rector / Directivo:** acceso de solo lectura a reportes e indicadores (dashboard RF29).
- **Usuario externo:** solicita reservas especiales en estado `pendiente` (requieren aprobación admin).
- **Sistema (actor automático):** validación de conflictos (RN3), auto-finalización de reservas vencidas (RN8), envío de notificaciones, generación de comprobantes.

Ver matriz detallada en [[RBAC]].

---

## 5. Reglas de negocio críticas

| # | Regla | Dónde se aplica |
|---|---|---|
| RN1 | Usuario debe estar registrado y autenticado para reservar, consultar historial o reportar novedades. | Middleware Next.js + RLS en todas las tablas. |
| RN3 | Un espacio académico no puede reservarse por más de un usuario en el mismo rango fecha/hora. | Constraint `EXCLUDE USING gist` + Edge Function `validar-reserva/`. |
| RN4 | Reservas de usuarios externos quedan `pendientes` hasta aprobación/rechazo admin. | Trigger en `reservas` + Edge Function `aprobar-reserva-externa/`. |
| RN5 | No se pueden eliminar espacios con reservas activas o futuras. | Trigger `BEFORE DELETE` en `espacios`. |
| RN6 | Toda modificación de inventario queda registrada en historial (usuario, fecha, tipo, descripción). | Tabla `inventario_historial` + trigger. |
| RN7 | Toda novedad debe estar asociada como mínimo a un usuario, un espacio y una descripción. | Constraint `NOT NULL` en `novedades`. |
| RN8 | Reservas vencidas cambian automáticamente a `finalizada`. | Edge Function `finalizar-reservas-vencidas/` invocada por cron de Supabase. |
| RN9 | Notificaciones al generar/cancelar reserva o registrar novedad. | Trigger + tabla `notificaciones`. |
| RN10 | Reportes solo consultables/exportables por admin o directivo. | RLS en vistas de reporte. |

---

## 6. Stack tecnológico

| Capa | Tecnología | Versión |
|---|---|---|
| Plataforma v1 | Web responsiva + PWA instalable | — |
| Frontend | Next.js (App Router) + TypeScript estricto | 14.x |
| Estilos | Tailwind CSS + shadcn/ui (Radix primitives) | 3.x / latest |
| PWA | `next-pwa` (_runtime caching_ Workbox) | latest |
| Backend | Supabase (Postgres + Auth + Storage + Edge Functions Deno) | Postgres 15 |
| Clientes Supabase | `@supabase/supabase-js` + `@supabase/ssr` | latest |
| Validaciones | Zod | latest |
| Testing unit/integration | Vitest + `@vitest/coverage-v8` | latest |
| Testing E2E | Playwright (chromium, firefox, webkit) | latest |
| Package manager | **pnpm** (npm prohibido por supply chain) | **9.15.9** |
| Runtime Node | Node.js | ≥ 20 |
| Orquestación de features | SDD (Spec-Driven Development) — ver Sección 9 de [[REGLAS_IMPORTANTES]] | — |

Justificación detallada: [[STACK]].

---

## 7. Estructura del repositorio

```
nexora_proyectofinal/
├── apps/
│   └── web/                  # App Next.js (App Router, PWA)
│       ├── app/              # (auth), (dashboard) y módulos
│       ├── components/       # ui/ (shadcn) + layout/ + módulos
│       ├── lib/              # supabase/, validations/, utils
│       ├── hooks/ types/ tests/ public/
│       └── configs (ts, tailwind, vitest, playwright, next-pwa)
├── supabase/
│   ├── migrations/           # 10 SQL files (esquema + RLS)
│   ├── functions/            # 8 Edge Functions Deno
│   ├── seed.sql
│   └── config.toml
├── docs/
│   ├── MAPA_MAESTRO.md       # Este archivo
│   ├── ARQUITECTURA.md
│   ├── STACK.md
│   ├── ESTRUCTURA.md
│   ├── RBAC.md
│   ├── DEVELOPMENT.md
│   ├── CHANGELOG.md
│   └── Sistema_Gestion_Recursos_Institucionales.docx.md
├── scripts/                  # dev.sh, setup.sh
├── REGLAS_IMPORTANTES.md
├── package.json              # pnpm workspaces
├── pnpm-workspace.yaml
├── .npmrc                    # shamefully-hoist=true
└── .env.example
```

Descripción archivo por archivo: [[ESTRUCTURA]].

---

## 8. Decisiones ADR (Architecture Decision Records) vigentes

| ADR | Título | Síntesis |
|---|---|---|
| ADR-001 | Backend Supabase-only | Postgres + Auth + Storage + Edge Functions como único backend. NO Express. Justifica: free tier, RLS, Deno cold start <50ms, less code. |
| ADR-002 | Web + PWA antes que apps nativas | Una sola codebase Next.js con `next-pwa`. Móvil/desktop nativos quedan fuera del alcance v1. |
| ADR-003 | Single repo con workspaces (NO monorepo Turborepo) | Suficiente para web+PWA. Si se suman apps nativas después, migrar a Turborepo. |
| ADR-004 | pnpm@9.15.9 obligatorio (npm prohibido) | Supply chain attacks (Mini Shai-Hulud, PromptMink) comprometen el cliente oficial de npm. La regla operativa completa con mapeo `npm → pnpm` está en `REGLAS_IMPORTANTES.md` Sección 14.5. |
| ADR-005 | TypeScript estricto + Zod | `strict: true`, `noUncheckedIndexedAccess: true`, validaciones en client y server. |
| ADR-006 | Identifiers y UI strings en español | Coherencia con la especificación y el dominio institucional colombiano. Riesgo asumido: harder para devs internacionales. |
| ADR-007 | RLS como capa única de autorización | Policies en SQL, no duplicadas en middleware. Excepciones: validación de conflicto de reservas (Edge Function Deno). |

Texto completo en [[ARQUITECTURA]] sección "Decisiones".

---

## 9. Estado actual del proyecto

> **Última actualización de esta sección:** 2026-07-20 — Scaffold base.

### Avance por módulo

| Módulo | Estado | Notas |
|---|---|---|
| M1 Gestión de Usuarios y Acceso | Pendiente | Login UIPlaceholder, sin auth real. Faltan RF01–RF06. |
| M2 Gestión de Espacios | Pendiente | Schema SQL listo. UI Placeholder. Faltan RF07–RF13. |
| M3 Gestión de Inventario | Pendiente | Schema SQL listo. UI Placeholder. Faltan RF14–RF20. |
| M4 Gestión de Reservas | Pendiente | Schema SQL + Edge Functions stub. Faltan RF21–RF25 + RPC `reservas_solapa`. |
| M5 Reportes y Seguimiento | Pendiente | Vistas SQL + Edge Functions stub. Faltan RF26–RF30. |

### Próximos pasos recomendados

1. `pnpm install` y `bash scripts/setup.sh` para validar que el scaffold arranca.
2. Validar `pnpm typecheck` en `apps/web`.
3. Iniciar el módulo M1 (Usuarios y Acceso) vía SDD: `/sdd-init` → `/sdd-new modulo-usuarios`.

---

## 10. Convenciones del repositorio

- **Commits:** Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`). Cuerpo en español OK. Sin "Co-Authored-By".
- **Branches:** `main` (protected), `feature/<modulo>-<tema>`, `fix/<modulo>-<tema>`, `docs/<tema>`.
- **PRs:** `ask-always` (según SDD preflight). Si >400 líneas cambiadas, frenar para aprobación del reviewer.
- **Testing:** Cobertura mínima 70% en módulos críticos (reservas e inventario) — RNF24.
- **Idioma:** Código, UI, comentarios en español. Sin emojis. Iconos via `lucide-react`.
- **Secretos:** Nunca en código. Solo `.env` (gitignored). Ver Sección 5.6 de [[REGLAS_IMPORTANTES]].

---

## 11. Cambios recientes (resumen)

Ver el detalle completo en [[CHANGELOG]].

| Fecha | Cambio | Artefactos |
|---|---|---|
| 2026-07-20 | Creación del scaffold base (repo + Next.js + Supabase migrations + Edge Functions + docs) | `apps/web/`, `supabase/`, `docs/`, `scripts/`, `package.json`, `pnpm-workspace.yaml` |
| 2026-07-20 | Migración npm → pnpm en todo el scaffold + `REGLAS_IMPORTANTES.md` adaptado de Lookitry | `package.json`, scripts, docs, `.npmrc` (raíz y web) |
| 2026-07-20 | Creación de `docs/MAPA_MAESTRO.md` y `docs/CHANGELOG.md` para cerrar links rotos en [[REGLAS_IMPORTANTES]] | Este archivo + `docs/CHANGELOG.md` |

---

**Mantenedor:** Equipo ADSO 36 — julio 2026.
**Última revisión del mapa:** 2026-07-20.
