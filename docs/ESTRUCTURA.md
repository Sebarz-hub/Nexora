# Estructura del repositorio NEXORA

> Mapa de cada archivo/directorio importante y por qué existe.

```
.
├── apps/
│   └── web/                  Aplicación Next.js (única). Contiene todo el frontend y la capa de Server Components/Actions.
├── supabase/                 Configuración de Supabase CLI: migraciones SQL, Edge Functions, seed.
├── docs/                     Documentación técnica y la especificación del sistema en español.
├── scripts/                  Scripts bash para arrancar entorno local y bootstrap del proyecto.
├── .gitignore                Exclusiones estándar (node_modules, .next, .env*, Supabase local, reportes de tests).
├── .editorconfig             Indentación y estilo base (2 espacios en TS, 4 en SQL).
├── .npmrc                    Configuración pnpm (shamefully-hoist=true) compartida.
├── .env.example              Plantilla de variables de entorno a nivel raíz.
├── package.json              Workspace raíz (pnpm). Dispara scripts en apps/web.
├── pnpm-workspace.yaml       Declaración de workspaces (`packages: ['apps/*']`).
└── README.md                 Punto de entrada del repo: descripción, stack, quick start.
```

## `apps/web/` — aplicación Next.js

```
apps/web/
├── app/                              App Router.
│   ├── (auth)/                       Route group sin segmento en URL. Aloja /login y /recuperar-contrasena.
│   ├── (dashboard)/                  Route group autenticado. Layout común + módulos.
│   │   ├── layout.tsx                Sidebar + header + guard de sesión (delegado al middleware).
│   │   ├── page.tsx                  Dashboard home con KPIs (RF29).
│   │   ├── usuarios/                 M1 — Gestión de Usuarios y Acceso (RF01–06).
│   │   ├── espacios/                 M2 — Gestión de Espacios (RF07–13).
│   │   ├── inventario/               M3 — Gestión de Inventario (RF14–20).
│   │   ├── reservas/                 M4 — Gestión de Reservas (RF21–25).
│   │   ├── novedades/                Novedades (parte de M3/M4, RF19).
│   │   └── reportes/                 M5 — Reportes y seguimiento (RF26–30).
│   ├── layout.tsx                    Layout raíz: <html lang="es-CO">, fuentes, providers, theme.
│   ├── globals.css                   Variables CSS de shadcn/ui (oklch) + tokens base de Tailwind.
│   └── manifest.ts                   Generador del manifest PWA.
├── components/                       Componentes React.
│   ├── ui/                           Primitivas shadcn/ui (Button, Input, Card, etc.). Ownership del código.
│   ├── layout/                       Sidebar, Header, breadcrumbs.
│   ├── reservas/                     Componentes específicos del módulo de reservas (calendario, formulario).
│   ├── espacios/                     Componentes específicos de espacios.
│   ├── inventario/                   Componentes específicos de inventario.
│   ├── usuarios/                     Componentes específicos de usuarios.
│   └── reportes/                     Componentes específicos de reportes (tablas, gráficos, exportadores).
├── lib/                              Utilidades compartidas (cliente y servidor).
│   ├── supabase/
│   │   ├── client.ts                 Cliente navegador (createBrowserClient) para Client Components.
│   │   ├── server.ts                 Cliente servidor (createServerClient) para Server Components/Actions.
│   │   └── middleware.ts             updateSession() que refresca cookies de Supabase.
│   ├── validations/                  Esquemas Zod (uno por módulo) en español, reutilizados cliente+servidor.
│   └── utils.ts                      cn(), formatters, helpers puros.
├── hooks/                            React hooks reutilizables (useDebounce, useToast, useSession, etc.).
├── types/
│   └── database.types.ts             Tipos de la base. Generados por `supabase gen types`. Placeholder inicial.
├── public/
│   ├── icons/                        Iconos PWA (192, 512, maskable). Placeholders hasta diseño final.
│   └── manifest.webmanifest          Manifiesto PWA estático (complementa manifest.ts).
├── tests/
│   ├── unit/                         Vitest. Mínimo: ejemplo.test.ts para validar el pipeline.
│   └── e2e/                          Playwright. Specs por flujo crítico (login, reservar, reportar).
├── middleware.ts                     Middleware de Next que invoca updateSession y redirige a /login si no hay sesión.
├── .env.example                      Variables de entorno específicas del frontend.
├── .env.local.example                Ejemplo del archivo .env.local.
├── next.config.mjs                   Configuración Next + plugin PWA.
├── tsconfig.json                     TypeScript estricto (strict, noUnusedLocals, noUncheckedIndexedAccess).
├── tailwind.config.ts                Tokens de Tailwind + tema shadcn.
├── postcss.config.js                 PostCSS (Tailwind + autoprefixer).
├── components.json                   Configuración shadcn/ui (style=default, base=slate).
├── playwright.config.ts              Proyectos Chromium/Firefox/WebKit, baseURL, trace on first retry.
├── vitest.config.ts                  jsdom, alias @/*, coverage v8 con umbrales RNF24.
├── package.json                      Dependencias y scripts del workspace web.
└── README.md                         Cómo correr el frontend, scripts, env vars, tests.
```

## `supabase/`

```
supabase/
├── config.toml                       Configuración del CLI: puertos locales, proyecto, secrets.
├── migrations/                       SQL versionado, aplicado en orden lexicográfico.
│   ├── 00000000000000_init.sql       Extensiones (pgcrypto, uuid-ossp), enums, tabla base.
│   ├── 00000000000001_roles_y_permisos.sql  Catálogo de roles.
│   ├── 00000000000002_usuarios.sql   perfiles + sesiones (RF01–06).
│   ├── 00000000000003_espacios.sql   Espacios (RF07–13).
│   ├── 00000000000004_inventario.sql inventario_items + historial (RF14–20).
│   ├── 00000000000005_reservas.sql   Reservas con índice GiST (RF21–25, RN3, RN8).
│   ├── 00000000000006_novedades.sql  Novedades (RF19).
│   ├── 00000000000007_sesiones.sql   Auditoría de accesos (RF06).
│   ├── 00000000000008_reportes_vistas.sql  Vistas materializadas para RF26–28 (RNF08).
│   └── 00000000000009_rls_policies.sql     Políticas RLS por tabla/rol.
├── functions/                        Edge Functions (Deno).
│   ├── _shared/                      cors.ts, supabase.ts (admin client), types.ts.
│   ├── validar-reserva/              RN3 — solapamientos.
│   ├── finalizar-reservas-vencidas/  RN8 — cron.
│   ├── aprobar-reserva-externa/      RF24, RN4.
│   ├── reporte-ocupacion/            RF26.
│   ├── reporte-inventario/           RF27.
│   ├── reporte-novedades/            RF28.
│   ├── exportar-pdf/                 RF30.
│   └── exportar-excel/               RF30.
├── seed.sql                          Datos de desarrollo: roles, espacios e inventario mínimos.
└── README.md                         Cómo correr Supabase local y desplegar.
```

## `docs/`

```
docs/
├── Sistema_Gestion_Recursos_Institucionales.docx.md  Especificación original (30 RF + 30 RNF + 30 CU).
├── ARQUITECTURA.md                   Decisiones, diagramas, mapa RF→tabla→policy→edge.
├── STACK.md                          Justificación de cada tecnología.
├── ESTRUCTURA.md                     Este archivo.
├── RBAC.md                           Matriz roles × permisos y reglas RLS.
└── DEVELOPMENT.md                    Cómo levantar el entorno de desarrollo.
```

## `scripts/`

- `dev.sh` — Arranca Supabase local + Next.js (`pnpm --filter web dev`).
- `setup.sh` — Bootstrap completo: `pnpm install --frozen-lockfile` + `supabase start` + `db reset` + `seed`.

## Convenciones

- **Gestor de paquetes**: pnpm@9.15.9 obligatorio; npm prohibido (ver `docs/STACK.md` y Sección 14 de `REGLAS_IMPORTANTES.md`).
- **Identificadores**: español para carpetas de dominio (`reservas/`, `inventario/`); inglés para tech estándar (`components/`, `lib/`, `hooks/`, `middleware.ts`).
- **UI**: español (es-CO) en todos los textos visibles.
- **Comentarios en código**: español neutro, sin voseo.
- **SQL**: snake_case, nombres de tabla en plural, PK siempre `id uuid default gen_random_uuid()`.
- **Commits**: Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`). Body en español opcional.