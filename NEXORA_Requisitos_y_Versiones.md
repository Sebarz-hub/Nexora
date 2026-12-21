# NEXORA - Requisitos, librerías y versiones

Guía para poder ejecutar el proyecto tal como está hoy (semanas 8 y 9 de la hoja de ruta, adaptadas al esquema real).
Actualizada al 21 de diciembre de 2026.

Las versiones de este documento se clasifican así:

- **Fijada**: la que exige la especificación unificada v2.0 (capítulo 8) o la que usa el código.
- **Confirmada**: la que apareció en la terminal del equipo durante las pruebas.
- **Última publicada**: la más reciente en npm a la fecha. Es solo informativa: **no se debe instalar** (ver sección 4).

---

## 1. Requisitos del equipo (se instalan una vez)

| Herramienta | Versión | Para qué sirve | Cómo comprobar |
|---|---|---|---|
| Windows 10/11 con WSL 2 | WSL actualizado | Lo necesita Docker Desktop | `wsl --status` |
| Git | 2.40 o superior | Control de versiones | `git --version` |
| Node.js | 20 LTS o superior (confirmada: 24.18.1) | Ejecuta Next.js y las herramientas | `node -v` |
| pnpm | **9.15.9** (fijada y confirmada) | Gestor de paquetes. **npm está prohibido** | `pnpm -v` |
| Docker Desktop | Reciente, con el motor en ejecución | Corre Supabase en local (Postgres, Auth, Studio) | `docker ps` |
| Supabase CLI | 3.2.0 confirmada (instalada en la raíz del repo) | Migraciones, `start`, `db reset` | `pnpm exec supabase --version` |
| Visual Studio Code | Cualquiera reciente | Editor | |

Notas:

- Instalar pnpm: `npm i -g pnpm@9.15.9`. Luego, una sola vez: `pnpm config set manage-package-manager-versions false`.
- La CLI de Supabase se usa con `pnpm exec supabase ...`. No hace falta instalarla globalmente.
- Docker necesita unos 4 GB de memoria asignada para correr Supabase local con comodidad.
- **Trabaja fuera de OneDrive** (por ejemplo `C:\dev\nexora`). OneDrive corrompe `node_modules` y deja archivos sin descargar.

---

## 2. Dependencias del proyecto

El repositorio es un monorepo pnpm. La aplicación está en `apps/web` (paquete `nexora-web`) y se declara en `pnpm-workspace.yaml` con `apps/*`.

### 2.1 Dependencias de ejecución (`apps/web`)

| Paquete | Fijada por la especificación | Confirmada en el equipo | Última publicada (solo informativa) |
|---|---|---|---|
| next | 14.2.x (rama 14.2, última 14.2.35) | por confirmar con el comando de la sección 7 | 16.5.3 |
| react / react-dom | 18.3.x (última 18.3.1) | por confirmar | 19.3.1 |
| @supabase/ssr | 0.5.x (el código necesita 0.4 o superior) | **0.5.2** | 0.12.7 |
| @supabase/supabase-js | 2.x | **2.119.2** | 2.121.0 |
| zod | 3.23 o superior de la rama 3 | **3.25.76** (última de la rama 3) | 4.6.7 |
| lucide-react | iconos del sistema | **0.441.0** | 1.94.0 |
| server-only | 0.0.x | **0.0.1** | 0.0.1 |

### 2.2 Dependencias de desarrollo (`apps/web`)

| Paquete | Fijada | Confirmada | Última publicada (solo informativa) |
|---|---|---|---|
| typescript | 5.6 estricto según especificación; el código compila con 5.9 | **5.9.3** (instalada en la raíz) | 7.1.2 |
| vitest | 2.1.x | **2.1.9** | 5.1.2 |
| eslint | 8.x | por confirmar con el comando de la sección 7 | 10.17.0 |
| eslint-config-next | misma versión de next (14.2.x) | por confirmar | 16.5.3 |
| tailwindcss | 3.4.x (última 3.4.19) | por confirmar | 4.3.5 |
| postcss, autoprefixer | los que ya trae el repo | ya están en el repo | |
| @playwright/test | 1.47.x (última de la rama: 1.47.2) | configurado, sin pruebas todavía | 1.66.1 |

### 2.3 Dependencias de la raíz del monorepo

| Paquete | Confirmada | Última publicada |
|---|---|---|
| supabase (CLI) | **3.2.0** (la propia CLI avisa que existe la 3.4.0) | 3.7.0 |
| typescript | **5.9.3** | 7.1.2 |

### 2.4 Imágenes de Docker que descarga Supabase (automático)

La primera vez que corres `supabase start`, la CLI descarga sola, entre otras, estas imágenes. No se instalan a mano.

| Servicio | Versión vista en el equipo |
|---|---|
| Postgres | 15.20.0 (coincide con Postgres 15 de la especificación) |
| Auth (gotrue) | v2.198.0 |
| Storage API | v1.96.0 |
| Kong (puerta de enlace) | 2.8.1 |
| Edge Runtime | v1.79.1 |

---

## 3. Instalación paso a paso

Desde la raíz del repositorio (por ejemplo `C:\dev\nexora`):

```powershell
# 1. Dependencias del lockfile
pnpm install

# 2. Si falta alguna de las librerías de la aplicación
pnpm -C apps/web add @supabase/ssr@0.5.2 @supabase/supabase-js zod@3.25.76 lucide-react@0.441.0 server-only

# 3. Base de datos local (Docker Desktop debe estar abierto)
pnpm exec supabase start
pnpm exec supabase db reset

# 4. Variables de entorno (sección 5), y luego la aplicación
pnpm -C apps/web dev
```

Después abre `http://localhost:3000`.

Si ejecutas desde Git Bash o PowerShell da igual. `-C apps/web` apunta a la carpeta, así que no depende del nombre del paquete.

---

## 4. Por qué no actualizar a las últimas versiones

Las "últimas publicadas" son versiones mayores incompatibles con este proyecto:

- **Next 16 y React 19** cambian APIs que usa el código (por ejemplo `useFormState` de `react-dom`) y el enrutador.
- **Zod 4**, **Tailwind 4**, **ESLint 10** y **Vitest 5** cambian su configuración y su API.
- **pnpm 12** no es compatible con el lockfile ni con `pnpm@9.15.9`, que es la versión que el proyecto fija.
- La especificación (capítulo 8 y capítulo 14) dice: no actualizar durante el proyecto y anotar mejoras en `docs/DECISIONES.md`.

Dentro de cada rama sí hay parches menores seguros: Next 14.2.35, React 18.3.1, Tailwind 3.4.19, ESLint 8.57.1, Vitest 2.1.9 y Playwright 1.47.2.

Nota sobre PWA: la especificación menciona "next-pwa 10.2". El paquete `next-pwa` en npm llega hasta la 5.6.0, así que probablemente se refiere al fork `@ducanh2912/next-pwa` (rama 10.2). No hace falta hasta la semana 14. Confírmalo antes de instalarlo.

---

## 5. Variables de entorno

Archivo `apps/web/.env.local` (no se sube a Git; debe estar en `.gitignore`):

```
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<clave pública (Publishable) que imprime supabase status>
SUPABASE_SERVICE_ROLE_KEY=<clave secreta (Secret) que imprime supabase status>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Para ver las claves locales: `pnpm exec supabase status -o env`.

- La CLI 3.x muestra la clave pública como `sb_publishable_...` y la secreta como `sb_secret_...`. Sirven en lugar de `anon` y `service_role`.
- `SUPABASE_SERVICE_ROLE_KEY` es solo de servidor. Nunca debe llevar el prefijo `NEXT_PUBLIC_` ni llegar al navegador.
- Para las pruebas de RLS se usan las mismas claves con estos nombres: `SUPABASE_URL`, `SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY`.
- Crear usuarios por invitación necesita correo (SMTP). En local, los correos aparecen en el buzón de pruebas del Studio local.

---

## 6. Servicios locales y puertos

| Servicio | Dirección |
|---|---|
| Aplicación Next.js | http://localhost:3000 |
| API de Supabase | http://127.0.0.1:54321 |
| Base de datos (Postgres) | 127.0.0.1:54322 |
| Studio (administración visual) | http://127.0.0.1:54323 |
| Buzón de correo de pruebas | http://127.0.0.1:54324 (puerto habitual) |

Usuarios de prueba (solo desarrollo, contraseña `Nexora-dev-2026!`):

| Correo | Rol |
|---|---|
| camila.torres@sena.edu.co | admin |
| laura.gomez@sena.edu.co | rector |
| carlos.perez@sena.edu.co | docente |
| julian.ortiz@sena.edu.co | personal |
| contacto@fundacioneducar.example | externo |

---

## 7. Comandos de verificación

```powershell
# Versiones instaladas en la aplicación
pnpm -C apps/web list next react react-dom typescript tailwindcss eslint eslint-config-next zod vitest @supabase/ssr @supabase/supabase-js lucide-react server-only

# Tipos, lint y pruebas unitarias (no necesitan base de datos)
pnpm -C apps/web exec tsc --noEmit --pretty false
pnpm -C apps/web lint
pnpm -C apps/web exec vitest run lib

# Base de datos
pnpm exec supabase db reset

# Pruebas de seguridad por rol (necesitan las claves de la sección 5)
$env:SUPABASE_URL="http://127.0.0.1:54321"
$env:SUPABASE_ANON_KEY="<clave pública>"
$env:SUPABASE_SERVICE_ROLE_KEY="<clave secreta>"
pnpm -C apps/web exec vitest run tests/rls

# Compilación de producción
pnpm -C apps/web build
```

Resultado esperado hasta hoy: `tsc` y `lint` sin errores, 19 pruebas unitarias en verde, `db reset` aplicando las migraciones 000 a 013 y el seed.

---

## 8. Problemas conocidos y su solución

| Síntoma | Causa | Solución |
|---|---|---|
| `Failed to switch pnpm to v9.15.9` | Copia de pnpm dañada | `npm i -g pnpm@9.15.9` y `pnpm config set manage-package-manager-versions false` |
| `No projects matched the filters` | El paquete se llama `nexora-web`, no `web` | Usar `pnpm -C apps/web ...` o `--filter nexora-web` |
| `Cannot find module ... supabase.js` | Comando ejecutado en otra carpeta (por ejemplo, la de OneDrive) | Trabajar solo en `C:\dev\nexora` |
| `inbucket in config.toml is no longer supported` | La CLI 3.x renombró la sección | En `supabase/config.toml`, cambiar `[inbucket]` por `[local_smtp]` |
| `failed to connect to the docker API` | Docker Desktop cerrado | Abrir Docker Desktop y comprobar con `docker ps` |
| Migración `00000000000000_init.sql` omitida | La CLI nueva se salta archivos llamados `init` | Renombrar a `00000000000000_esquema_base.sql` |
| `relation "public.perfiles" does not exist` en la primera migración | La CLI valida el cuerpo de las funciones SQL al crearlas | `set check_function_bodies = off;` al inicio de `esquema_base.sql` |
| `data type uuid has no default operator class for access method "gist"` | Falta la extensión `btree_gist` | `create extension if not exists btree_gist;` al inicio de `esquema_base.sql` |
| Errores de tipos `possibly undefined` o `implicitly any` | Se sobrescribieron los arreglos al volver a descomprimir zips | Aplicar de nuevo `nexora-fix-tipos.zip` y hacer commit |

Orden correcto para reaplicar los zips: semana 8, semana 9, `nexora-ajuste-esquema.zip` y `nexora-fix-tipos.zip`.

---

## 9. Qué todavía no hace falta instalar

- **Playwright** (pruebas E2E) y sus navegadores: semana 14.
- **PWA** (`@ducanh2912/next-pwa`): semana 14.
- **Deno y Edge Functions**: semanas 11 a 13. Hoy son esqueletos; la CLI las ejecuta con Docker.
- **gitleaks** y `pnpm audit`: revisión de seguridad final (capítulo 13). `pnpm audit` ya funciona con pnpm.
- **Proveedor de correo real**: solo si el equipo decide enviar notificaciones por correo (pregunta abierta número 6 del capítulo 14).

---

## 10. Estructura mínima del repositorio

```
nexora/
  apps/web/              aplicación Next.js (paquete nexora-web)
  supabase/
    config.toml          configuración de la CLI (usa [local_smtp])
    migrations/          000 a 009 (equipo) y 011 a 013 (semanas 8 y 9)
    seed.sql             datos de desarrollo (nunca en producción)
  docs/                  DECISIONES.md y notas de decisiones
  pnpm-workspace.yaml    packages: apps/*
```
