# OWASP Compliance — NEXORA

> Documento vivo de cumplimiento del estandar **OWASP Top 10:2025** y mapeo contra **OWASP ASVS 4.0** (Nivel 2 objetivo para MVP).
> Aplica a NEXORA v2.0 — sistema de gestion de recursos institucionales sobre Next.js 14 (App Router) + Supabase + Postgres 15 + Deno Edge Functions.
>
> Mantenedores: equipo ADSO 36. Toda modificacion a una superficie de control (endpoint, tabla, Edge Function) DEBE reflejarse en este documento antes de cerrar la tarea.
>
> Referencias canonicas:
> - Especificacion: `/home/travis/Juli/nexora_proyectofinal/docs/Sistema_Gestion_Recursos_Institucionales.docx.md`
> - Reglas de implementacion: `/home/travis/Juli/nexora_proyectofinal/REGLAS_IMPORTANTES.md`
> - RBAC y matriz: `/home/travis/Juli/nexora_proyectofinal/docs/RBAC.md`
> - Arquitectura: `/home/travis/Juli/nexora_proyectofinal/docs/ARQUITECTURA.md`
> - Stack: `/home/travis/Juli/nexora_proyectofinal/docs/STACK.md`

---

## Indice

1. [Alcance y nivel objetivo](#alcance-y-nivel-objetivo)
2. [A01:2025 - Broken Access Control](#a012025---broken-access-control)
3. [A02:2025 - Security Misconfiguration](#a022025---security-misconfiguration)
4. [A03:2025 - Software Supply Chain Failures](#a032025---software-supply-chain-failures)
5. [A04:2025 - Cryptographic Failures](#a042025---cryptographic-failures)
6. [A05:2025 - Injection](#a052025---injection)
7. [A06:2025 - Insecure Design](#a062025---insecure-design)
8. [A07:2025 - Authentication Failures](#a072025---authentication-failures)
9. [A08:2025 - Software or Data Integrity Failures](#a082025---software-or-data-integrity-failures)
10. [A09:2025 - Security Logging and Alerting Failures](#a092025---security-logging-and-alerting-failures)
11. [A10:2025 - Mishandling of Exceptional Conditions](#a102025---mishandling-of-exceptional-conditions)
12. [Controles cross-cutting (mapeo ASVS 4.0)](#controles-cross-cutting-mapeo-asvs-40)
13. [Pipeline de verificacion](#pipeline-de-verificacion)
14. [Herramientas usadas y por usar](#herramientas-usadas-y-por-usar)
15. [Matriz de severidad para hallazgos](#matriz-de-severidad-para-hallazgos)
16. [Como deben comportarse los agentes](#como-deben-comportarse-los-agentes)
17. [Changelog tracking](#changelog-tracking)

---

## Alcance y nivel objetivo

| Item | Valor |
|---|---|
| Version del estandar | OWASP Top 10:2025 (oficial) |
| Framework de verificacion | OWASP ASVS 4.0 |
| Nivel objetivo MVP | **Level 2** (aplicaciones con datos transaccionales) |
| Nivel objetivo post-MVP | Level 3 para modulos con datos personales sensibles (RF05 perfiles, RF06 sesiones) |
| Aplicacion | NEXORA v2.0 — SaaS web multi-tenant institucional |
| Stack auditable | Next.js 14.2.x, TypeScript 5.4+, Supabase cloud, Postgres 15, Deno 1.45+ |
| Datos en alcance | Credenciales (Supabase Auth), perfiles, reservas, inventario, sesiones, notificaciones |
| Excluido del alcance MVP | Apps moviles nativas, biometria, ERP institucional (ver seccion 1.8 "Fuera del alcance" del spec) |

**Convención de estado en tablas:** `Implementado` | `Parcial` | `Pendiente` | `En diseno`.

---

## A01:2025 - Broken Access Control

**Que es:** fallas que permiten a usuarios actuar fuera de sus permisos previstos: ver/modificar datos de otros, escalar privilegios, evadir controles por URL/parametro, abusar de tokens JWT, manipular el estado desde el cliente.

**Como nos afecta NEXORA:** la plataforma maneja datos institucionales por usuario (perfiles RF01-RF05, reservas RF10-RF13, inventario RF14-RF20). Un docente no debe ver reservas de otros, un externo no debe escribir en `inventario_items`, un rector no debe poder borrar usuarios. La superficie de ataque incluye: rutas `(dashboard)`, Server Actions, Edge Functions con `service_role` que omiten RLS a proposito, y APIs REST autogeneradas por PostgREST.

**Mitigaciones implementadas (estado actual):**

| Control | Capa | Archivo/ubicacion | Verificado por |
|---|---|---|---|
| RLS habilitada en 10 tablas (`perfiles`, `sesiones`, `espacios`, `inventario_items`, `inventario_historial`, `reservas`, `novedades`, `notificaciones`, `configuracion_sistema`, `roles`) | Supabase RLS | `/home/travis/Juli/nexora_proyectofinal/supabase/migrations/00000000000009_rls_policies.sql` | `select * from pg_policies where schemaname='public';` |
| Politicas por rol: admin full; docente ve lo propio + lo publico; rector lectura amplia; externo solo INSERT en reservas con estado forzado a `pendiente` | Postgres policy | `00000000000009_rls_policies.sql` lineas 50-251 | Tests unitarios en `apps/web/tests/unit/rls/` (pendiente) |
| Helpers `is_admin()` y `is_rector_or_admin()` con `security definer` para evitar recursion en policies | Postgres function | `00000000000009_rls_policies.sql` lineas 22-45 | Lectura + revision de codigo |
| Middleware Next.js que refresca sesion y redirige a `/login` si no hay `user` en rutas protegidas (excluye assets y `/manifest`) | Next.js middleware | `/home/travis/Juli/nexora_proyectofinal/apps/web/middleware.ts` + `/home/travis/Juli/nexora_proyectofinal/apps/web/lib/supabase/middleware.ts` | E2E Playwright (pendiente) |
| Cliente de Supabase usa `auth.uid()` para `perfiles.id = auth.uid()` y filtra por `usuario_id = auth.uid()` en reservas y novedades | RLS + Server Components | `00000000000009_rls_policies.sql` (politicas `*_self_*`, `*_own`) | Pruebas manuales con JWT de cada rol |
| Trigger `reservas_force_estado_externo` fuerza `estado='pendiente'` cuando el solicitante es externo (RN4) | Postgres trigger | `/home/travis/Juli/nexora_proyectofinal/supabase/migrations/00000000000005_reservas.sql` lineas 70-94 | Smoke test E2E |
| Restriccion `chk_fechas` en `reservas` (fecha_fin > fecha_inicio) previene manipulacion directa via SQL injection o RLS bypass | Postgres check | `00000000000005_reservas.sql` linea 22 | Inserts con datos invalidos deben fallar |
| Indice GiST + exclusion concept para solapamientos (RN3) como defensa complementaria a la validacion en Edge Function | Postgres index | `00000000000005_reservas.sql` lineas 51-58 | `EXPLAIN` con reservas solapadas |
| Edge Functions usan `getUserClient(req)` (respeta RLS) cuando actuan en nombre del usuario; solo `getAdminClient()` (service_role) para procesos de sistema | Edge Function pattern | `/home/travis/Juli/nexora_proyectofinal/supabase/functions/_shared/supabase.ts` | Code review de cada nueva EF |

**Mitigaciones pendientes (gaps):**

- **HIGH** — Tests de IDOR (Insecure Direct Object Reference): no existe suite automatizada que verifique que un usuario A no pueda leer/modificar la reserva `id=X` del usuario B pasando el UUID por URL/Server Action. Crear `apps/web/tests/unit/rls/idor.test.ts` con cuatro perfiles (admin, docente, rector, externo) y casos positivos/negativos por tabla.
- **HIGH** — Tests de autorizacion por Edge Function: `validar-reserva`, `finalizar-reservas-vencidas`, `aprobar-reserva-externa` son stubs con `TODO`. Falta la implementacion del INSERT/UPDATE y la verificacion de que la autorizacion JWT (claim `rol`) se aplica antes de cada mutacion.
- **MEDIUM** — Autorizacion en la capa de Next.js: la UI oculta controles por rol pero el servidor no re-verifica antes de cada Server Action. Anadir helper `requireRole(["admin","rector"])` reusable en `apps/web/lib/auth/`.
- **MEDIUM** — Permiso granular por item de inventario: la policy actual permite a cualquier docente/rector ver TODO el inventario; el spec sugiere filtrar por espacios que el docente ha reservado (ver `docs/RBAC.md` fila RF14). Documentar la decision final (¿se relaja a "todos los items activos"?) o implementar la subconsulta.
- **LOW** — Revocar `DELETE` para docentes en `reservas` cuando estado sea `confirmada` con horas de anticipacion. La policy actual permite borrar propias en `pendiente|confirmada`; conviene endurecer la regla.

**Reglas de codigo aplicables (REGLAS_IMPORTANTES.md):**

- Seccion 6 (Politicas RLS): "Toda tabla que contenga datos sensibles DEBE tener RLS habilitada" y "Probar politicas con usuarios de cada rol; no validar autorizacion unicamente desde la interfaz".
- Seccion 7 (Edge Functions): "Toda logica transaccional critica debe vivir como Edge Function en `supabase/functions/`. PROHIBIDO colocar logica de negocio transaccional critica en Route Handlers de Next.js".
- Seccion 5.1 (TypeScript estricto): previene accesos inseguros via `?.` y `??` obligatorios.

**Como verificar manualmente:**

```bash
# 1) Listar policies activas y verificar que toda tabla sensible las tiene.
psql "$SUPABASE_DB_URL" -c "
  select schemaname, tablename, policyname, cmd, qual
  from pg_policies
  where schemaname = 'public'
  order by tablename, policyname;
"

# 2) Confirmar que RLS esta habilitada (relultatdo esperado: t / true).
psql "$SUPABASE_DB_URL" -c "
  select tablename, rowsecurity
  from pg_tables
  where schemaname = 'public'
  order by tablename;
"

# 3) Probar IDOR con curl: docente A intenta leer reserva de docente B.
ANON_KEY="${NEXT_PUBLIC_SUPABASE_ANON_KEY:?falta ANON_KEY}"
TOKEN_DOCENTE_A="<jwt-docente-A>"
RESERVA_DE_B="<uuid-reserva-de-B>"
curl -sS -H "apikey: ${ANON_KEY}" -H "Authorization: Bearer ${TOKEN_DOCENTE_A}" \
  "${NEXT_PUBLIC_SUPABASE_URL}/rest/v1/reservas?id=eq.${RESERVA_DE_B}&select=*"
# Esperado: lista vacia o 401/403.

# 4) Probar trigger RN4: externo intenta insertar reserva confirmada.
curl -sS -X POST \
  -H "apikey: ${ANON_KEY}" -H "Authorization: Bearer <jwt-externo>" \
  -H "Content-Type: application/json" \
  -d '{"espacio_id":"<uuid>","fecha_inicio":"2026-08-01T08:00:00Z","fecha_fin":"2026-08-01T10:00:00Z","estado":"confirmada","comprobante_codigo":"EXT-001"}' \
  "${NEXT_PUBLIC_SUPABASE_URL}/rest/v1/reservas"
# Esperado: insertado pero estado forzado a 'pendiente' por el trigger.
```

**RF/RN cubiertos por NEXORA spec:**

- RF01-RF06 (Usuarios y acceso), RF07-RF13 (espacios), RF14-RF20 (inventario), RF21-RF25 (reservas), RF26-RF30 (reportes).
- RN2 (cada usuario con rol asignado), RN3 (no solapada, enforcement en BD), RN4 (externo en pendiente), RN5 (no eliminar espacios con reservas activas — falta FK logica via trigger), RN10 (reportes solo admin/rector).

---

## A02:2025 - Security Misconfiguration

**Que es:** configuraciones incorrectas o por defecto que exponen servicios, dejan endpoints innecesarios activos, exponen stack traces, no endurecen headers HTTP, o filtran informacion por mensajes de error.

**Como nos afecta NEXORA:** aplicacion PWA accesible por internet con informacion institucional. Una configuracion debil expone: panel admin a internet, manifest sin scope correcto, service worker sirviendo rutas privadas en cache, falta de headers `Strict-Transport-Security` o `Content-Security-Policy` que permite inyeccion de scripts, y el peor escenario: la `service_role` key de Supabase en el bundle del cliente daria control total de la base de datos.

**Mitigaciones implementadas (estado actual):**

| Control | Capa | Archivo/ubicacion | Verificado por |
|---|---|---|---|
| `service_role` key NUNCA usada en el bundle del cliente: solo `createBrowserClient` recibe `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Next.js config + env | `/home/travis/Juli/nexora_proyectofinal/apps/web/lib/supabase/client.ts` lineas 11-19 | `pnpm build` y grep en `.next/static` (pendiente automatizar) |
| `poweredByHeader: false` en Next config elimina el header `X-Powered-By: Next.js` | Next.js config | `/home/travis/Juli/nexora_proyectofinal/apps/web/next.config.mjs` linea 6 | `curl -I http://localhost:3000` |
| Variables de entorno separadas: `.env` (ignorado) para reales, `.env.example` solo placeholders, `NEXT_PUBLIC_*` explicito para valores que SI van al cliente | Config | `/home/travis/Juli/nexora_proyectofinal/.gitignore` + `apps/web/lib/supabase/server.ts` | `git status` no debe mostrar `.env`; `grep -r "service_role" .next/` debe ser vacio |
| Validacion explicita de env vars en arranque (`url` y `anonKey` obligatorios; sino lanza error) | Next.js runtime | `apps/web/lib/supabase/client.ts` y `server.ts` | Tests unitarios `env.test.ts` (pendiente) |
| PWA manifest con `lang: "es-CO"`, `display: "standalone"`, `theme_color` y `background_color` declarados | PWA manifest | `/home/travis/Juli/nexora_proyectofinal/apps/web/app/manifest.ts` + `/home/travis/Juli/nexora_proyectofinal/apps/web/public/manifest.webmanifest` | Lighthouse PWA audit |
| HTTPS obligatorio en produccion (RNF04) — manejado por el proveedor de deploy (Vercel/Netlify/Cloudflare) | Deploy / TLS | `docs/STACK.md` seccion "Frontend" | Cabecera `Strict-Transport-Security` en `curl -I` |
| Sin scripts de preinstalacion en `package.json` de `apps/web` (cero `preinstall`/`postinstall`) | pnpm + npm config | `/home/travis/Juli/nexora_proyectofinal/apps/web/package.json` | `cat package.json \| jq '.scripts'` no debe mostrar hooks |
| Edge Functions validan `req.method` antes de procesar y responden 405 si no coincide | Edge Function | `/home/travis/Juli/nexora_proyectofinal/supabase/functions/validar-reserva/index.ts` lineas 19-21 | Smoke tests E2E |
| `corsHeaders` en Edge Functions permite `*` para desarrollo; en produccion deberia restringirse al dominio NEXORA | Edge Function CORS | `/home/travis/Juli/nexora_proyectofinal/supabase/functions/_shared/cors.ts` lineas 4-9 | Hardening pendiente (ver gaps) |

**Mitigaciones pendientes (gaps):**

- **HIGH** — Cabeceras de seguridad HTTP ausentes: faltan `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`. Anadir via `next.config.mjs` (`headers()` async) o middleware. RNF19 (WCAG 2.1 AA) se ve afectado parcialmente.
- **HIGH** — CORS abierto (`Access-Control-Allow-Origin: *`): aceptable para desarrollo pero en produccion debe restringirse a `https://nexora.<institucion>.edu.co`. Parametrizar via `DENO_ENV` o `NEXT_PUBLIC_APP_URL`.
- **MEDIUM** — Falta `headers()` en `next.config.mjs` para `/_next/static/*` y `/icons/*` con `Cache-Control: public, max-age=31536000, immutable`.
- **MEDIUM** — `getAdminClient()` en Edge Functions: comentario indica que omite RLS a proposito. Falta un wrapper que registre el `auth.uid()` que origino la llamada y emita un log a `sesiones` o `notificaciones` para auditoria.
- **MEDIUM** — Sin verificacion automatica de que el bundle del cliente NO contiene `service_role` o `SUPABASE_SERVICE_ROLE_KEY`. Anadir un test E2E o un script de CI que haga `grep -r "service_role" apps/web/.next/static/ 2>/dev/null` y falle el build.
- **LOW** — El manifest PWA tiene iconos placeholder (texto plano). Reemplazar por PNGs validos antes de build de produccion (ver `docs/CHANGELOG.md` seccion Known Issues 2026-07-20).

**Reglas de codigo aplicables (REGLAS_IMPORTANTES.md):**

- Seccion 5.3 (Gestion de Secretos): "La `service_role` de Supabase nunca debe llegar al bundle del navegador".
- Seccion 5.3: "Antes de cada commit autorizado, verificar que no se introduzcan secretos con `gitleaks detect`".
- Seccion 13: sin emojis, codigo directo, sin comentarios obvios.

**Como verificar manualmente:**

```bash
# 1) Cabeceras HTTP de la app corriendo.
curl -sI http://localhost:3000/login | grep -iE "x-powered-by|content-security|strict-transport|x-frame|x-content-type|referrer|permissions"
# Esperado: x-powered-by ausente; el resto presente cuando se implemente A02.

# 2) Buscar service_role en el bundle construido.
pnpm --filter web build
grep -rE "service_role|SUPABASE_SERVICE_ROLE_KEY" apps/web/.next/static/ 2>/dev/null
# Esperado: 0 coincidencias.

# 3) Verificar que .env esta ignorado y no tiene secretos reales.
git check-ignore -v apps/web/.env apps/web/.env.local 2>/dev/null
# Esperado: ruta con prefijo .gitignore.

# 4) Probar CORS abierto de Edge Function local.
curl -sI -X OPTIONS "$SUPABASE_URL/functions/v1/validar-reserva" \
  -H "Origin: https://atacante.example" \
  -H "Access-Control-Request-Method: POST"
# Esperado: Access-Control-Allow-Origin: *. Cuando se endurezca, debe ser
# https://<dominio-nexora>.
```

**RF/RN cubiertos por NEXORA spec:**

- RNF04 (HTTPS + TLS), RNF26 (compatibilidad navegadores), RNF29 (despliegue on-premise o cloud), RNF30 (escalabilidad horizontal).

---

## A03:2025 - Software Supply Chain Failures

**Que es:** riesgos introducidos por componentes de terceros (npm/pip/maven/acciones de GitHub/dependencias transitivas/imagenes Docker). En mayo de 2026 se documentaron ataques masivos al registro de NPM (Mini Shai-Hulud, PromptMink) que ejecutaron scripts de preinstalacion para exfiltrar credenciales.

**Como nos afecta NEXORA:** proyecto que declara 12 dependencias runtime + 16 devDependencies en `apps/web` y maneja credenciales de Supabase en `.env`. Una dependencia comprometida podria leer el archivo de entorno, exfiltrar tokens, instalar backdoors o publicar nuevas versiones maliciosas (ataques de confusion). Ademas, el proyecto integra `firecrawl-cli` como dependencia externa de cadena de suministro para tareas de scraping (ver `docs/SKILLS.md`).

**Mitigaciones implementadas (estado actual):**

| Control | Capa | Archivo/ubicacion | Verificado por |
|---|---|---|---|
| `pnpm@9.15.9` pinneado en `packageManager` y `engines` del raiz | pnpm config | `/home/travis/Juli/nexora_proyectofinal/package.json` lineas 9-13 | `pnpm --version` debe reportar 9.15.9 |
| `pnpm` como unico gestor permitido; `npm install` y `npx` operativos prohibidos (Regla 14.1, 14.5) | Documento de reglas | `/home/travis/Juli/nexora_proyectofinal/REGLAS_IMPORTANTES.md` secciones 14.1, 14.5 | `grep -rE "^[^#*]*\\bnpm\\b" apps/web/scripts/docs` no debe contener comandos npm operativos |
| `pnpm-lock.yaml` trackeado en Git — fuente de verdad del arbol de dependencias | pnpm lockfile | `/home/travis/Juli/nexora_proyectofinal/pnpm-lock.yaml` | `git ls-files pnpm-lock.yaml` debe listarlo |
| `pnpm install --frozen-lockfile` en CI/scripts para impedir drift | Scripts | `/home/travis/Juli/nexora_proyectofinal/scripts/setup.sh` | Inspección de scripts |
| `.npmrc` con `shamefully-hoist=true` documentado (compatibilidad con paths de TypeScript); no debilita la seguridad per se | pnpm config | `/home/travis/Juli/nexora_proyectofinal/.npmrc` + `/home/travis/Juli/nexora_proyectofinal/apps/web/.npmrc` | `cat .npmrc` |
| `pnpm-workspace.yaml` declara `packages: ['apps/*']` para monorepo explicito | pnpm config | `/home/travis/Juli/nexora_proyectofinal/pnpm-workspace.yaml` | `pnpm -r list` |
| Regla obligatoria de validacion en [Socket.dev](https://socket.dev) antes de agregar cualquier libreria nueva | Politica | `REGLAS_IMPORTANTES.md` seccion 14.4 | Checklist manual en PRs |
| Deno para Edge Functions: dependencias via `https://esm.sh/<pkg>@<version>` pinneadas en imports (ej. `https://esm.sh/@supabase/supabase-js@2.45.4`) | Edge Function imports | `/home/travis/Juli/nexora_proyectofinal/supabase/functions/_shared/supabase.ts` linea 5 | Code review de cada import |
| `firecrawl-cli@1.19.27` pinneado globalmente (instalado con `npx -y` solo para setup de skills, no en runtime del proyecto) | Documentacion externa | `/home/travis/Juli/nexora_proyectofinal/docs/SKILLS.md` seccion Firecrawl | No debe aparecer en `apps/web/package.json` |
| `corepack prepare pnpm@9.15.9 --activate` estandar para activar pnpm sin instalar global | Scripts | `REGLAS_IMPORTANTES.md` seccion 14.2 + `scripts/setup.sh` | Verificacion manual |

**Mitigaciones pendientes (gaps):**

- **HIGH** — Sin escaneo automatizado de vulnerabilidades en CI. Anadir `pnpm audit --prod --audit-level=high` como step obligatorio. Ademas integrar Socket.dev (CLI o web) en el flujo de PR para revisar nuevas dependencias.
- **HIGH** — `firecrawl-cli` instalado como dependencia operativa del proyecto aunque solo se use para bootstrap de skills. Documentar su exclusion explicita de `apps/web` y restringir su uso al setup inicial (ver `docs/SKILLS.md`).
- **MEDIUM** — Sin `Dependabot`/`Renovate` configurado: las actualizaciones de seguridad de Next.js, `@supabase/ssr` y Deno no llegan automaticamente. Anadir `.github/dependabot.yml` con grupos por ecosistema (pnpm, Deno, GitHub Actions).
- **MEDIUM** — Sin firma de commits (GPG/SSH) ni `provenance` en builds. Considerar `npm config set sign-git-commit true` no aplica (npm) pero se puede configurar git a nivel repo.
- **MEDIUM** — No hay `SBOM` (Software Bill of Materials) generado. Anadir `pnpm dlx @cyclonedx/cyclonedx-npm --output-format json --output-file sbom.json` en el pipeline de release.
- **LOW** — Sin politica explicita de `peerDependencies` estrictos; pnpm avisa pero no falla. Documentar si se quiere `--strict-peer-dependencies` en CI.

**Reglas de codigo aplicables (REGLAS_IMPORTANTES.md):**

- Seccion 14.1 (Prohibicion de npm install) — razon: ataques Mini Shai-Hulud y PromptMink.
- Seccion 14.2 (Uso obligatorio de pnpm) — version fija 9.15.9.
- Seccion 14.3 (Configuracion obligatoria) — `shamefully-hoist`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `packageManager`, `engines`.
- Seccion 14.4 (Auditoria de seguridad) — Socket.dev antes de cada nueva dependencia.
- Seccion 14.5 (Adaptacion automatica npm → pnpm) — protocolo obligatorio para todo agente.

**Como verificar manualmente:**

```bash
# 1) Version de pnpm y gestor activo.
pnpm --version
# Esperado: 9.15.9

# 2) Verificar que npm no esta operativo en scripts.
grep -rE "^[^#*]*\bnpm\b" /home/travis/Juli/nexora_proyectofinal/scripts \
  /home/travis/Juli/nexora_proyectofinal/apps/web \
  /home/travis/Juli/nexora_proyectofinal/supabase/functions 2>/dev/null
# Esperado: solo menciones disuasivas (comentarios que explican la prohibicion).
# Si aparece un comando operativo, es hallazgo A03 HIGH.

# 3) Lockfile tracked.
git -C /home/travis/Juli/nexora_proyectofinal ls-files pnpm-lock.yaml
# Esperado: ruta listada.

# 4) Auditoria de vulnerabilidades conocidas.
pnpm audit --prod
# Esperado: 0 vulnerabilidades criticas/altas.

# 5) Buscar dependencias con scripts de preinstalacion declarados.
pnpm -r why 2>/dev/null | grep -iE "preinstall|postinstall" | head -20
# Esperado: vacio o solo dependencias legitimas (ej. esbuild).
```

**RF/RN cubiertos por NEXORA spec:**

- RNF21 (estandares de codificacion), RNF29 (despliegue cloud u on-premise), RNF30 (escalabilidad horizontal).

---

## A04:2025 - Cryptographic Failures

**Que es:** falta de cifrado o uso incorrecto de primitivas criptograficas. Incluye transmision en claro (HTTP), almacenamiento de secretos en texto plano, algoritmos debiles (MD5, SHA-1 sin salt), claves pequenas, gestion de claves deficiente, JWT con algoritmo `none` o sin firma, exposicion de datos sensibles en URL.

**Como nos afecta NEXORA:** maneja credenciales de usuario (RF01-RF02, RNF01), codigos de comprobante de reserva (RF13, campo `comprobante_codigo`), UUIDs de espacios y reservas en URLs, y datos institucionales que pueden incluir PII (RF05: documento, telefono, correo).

**Mitigaciones implementadas (estado actual):**

| Control | Capa | Archivo/ubicacion | Verificado por |
|---|---|---|---|
| Contrasenas hasheadas con `bcrypt` + sal automatico, gestionado enteramente por Supabase Auth (RNF01) | Supabase Auth | `auth.users` (gestion interna) | Crear usuario y verificar que el hash aparece en `auth.users.encrypted_password` (columna inaccesible via API) |
| HTTPS + TLS obligatorio en produccion (RNF04) | Deploy / TLS | `docs/STACK.md` seccion Frontend | `curl -I https://<dominio>` debe reportar HSTS |
| Sesiones manejadas via cookies HTTP-only, Secure, SameSite=Lax (configuracion de `@supabase/ssr` por defecto) | Next.js + `@supabase/ssr` | `/home/travis/Juli/nexora_proyectofinal/apps/web/lib/supabase/server.ts` lineas 17-37 | DevTools → Application → Cookies |
| JWT firmado por Supabase con HS256/RS256 (configuracion del proyecto Supabase); el cliente solo lee claims publicos | Supabase Auth | `apps/web/lib/supabase/client.ts` y `server.ts` | Decodificar `getUser()` y verificar firma |
| Comprobantes de reserva con campo `comprobante_codigo` UNIQUE, suficiente entropia (longitud >= 12) | DB constraint | `/home/travis/Juli/nexora_proyectofinal/supabase/migrations/00000000000005_reservas.sql` linea 17 | `select count(*) from reservas where comprobante_codigo is null;` debe ser 0 |
| UUIDs v4 (random) para PKs — no enumerables | Postgres / pgcrypto | `gen_random_uuid()` en `00000000000000_init.sql` linea 9 + cada tabla | `select id from perfiles limit 1;` |
| Conexiones a Supabase por TLS (la libreria `@supabase/supabase-js` lo exige por defecto) | Driver | Dependencia `@supabase/supabase-js@^2.45.4` | `psql "$SUPABASE_DB_URL" -c "select ssl_is_used();"` debe devolver `t` |
| Datos sensibles (contrasenas) NO expuestos en mensajes de error: Zod y la capa de servidor lanzan mensajes genericos en espanol (RNF18) | Validacion | `/home/travis/Juli/nexora_proyectofinal/apps/web/lib/validations/*.ts` | `grep -r "password" apps/web/lib/validations` debe mostrar solo nombres de campos |
| Sin almacenamiento de secretos en archivos tracked: `.env` ignorado, `.env.example` solo con placeholders | Gitignore | `/home/travis/Juli/nexora_proyectofinal/.gitignore` | `git check-ignore .env` |

**Mitigaciones pendientes (gaps):**

- **HIGH** — Sin politica de rotacion de claves documentada: API keys, `service_role` y `anon_key` no tienen ciclo de vida definido. Anadir seccion en `docs/DEVELOPMENT.md` con periodicidad (ej. cada 90 dias para `service_role`; `anon_key` se considera publica).
- **HIGH** — Verificacion de cifrado en reposo: Supabase cloud lo hace por defecto (LUKS en disco) pero hay que documentarlo y probarlo en el smoke test del setup.
- **MEDIUM** — Cookies sin flag `__Host-`: la implementacion actual de `@supabase/ssr` usa nombres de cookie `sb-<project>-auth-token`. Migrar a prefijo `__Host-` para fijar dominio y bloquear subdominios.
- **MEDIUM** — Cifrado a nivel de campo para PII sensible: campos como `documento` y `telefono` viven en `public.perfiles` en texto plano. Considerar `pgcrypto` con `pgp_sym_encrypt` para instituciones que lo requieran (configuracion opcional via `configuracion_sistema`).
- **MEDIUM** — Sin verificacion automatica de TLS minimo (TLS 1.2+). Anadir test E2E que falle si la cadena de certificados usa SHA-1 o TLS 1.0/1.1.
- **LOW** — `comprobante_codigo` sin politica explicita de longitud/entropia. Anadir CHECK constraint con `length(comprobante_codigo) >= 12` o generarlo via `gen_random_uuid()`.

**Reglas de codigo aplicables (REGLAS_IMPORTANTES.md):**

- Seccion 5.3 (Gestion de Secretos): "REGLA ABSOLUTA: NUNCA escribir credenciales, API keys, tokens, contrasenas, claves privadas ni connection strings literales en codigo".
- Seccion 5.3: "Si un secreto fue expuesto, debe rotarse; eliminarlo del archivo no es suficiente".

**Como verificar manualmente:**

```bash
# 1) Cabeceras TLS y HSTS.
curl -sI https://<dominio-nexora> | grep -iE "strict-transport|server|alt-svc"
# Esperado: strict-transport-security: max-age=63072000; includeSubDomains

# 2) Cookies de sesion.
curl -sI -c - https://<dominio-nexora>/login | grep -iE "set-cookie|httponly|secure|samesite"
# Esperado: HttpOnly; Secure; SameSite=Lax

# 3) Verificar que contrasenas nunca se exponen via API REST.
psql "$SUPABASE_DB_URL" -c "
  select column_name
  from information_schema.columns
  where table_schema='auth' and table_name='users'
    and column_name in ('encrypted_password','email_change','phone_change');
"
# Esperado: columnas existen en auth.users (gestion Supabase), pero NO en public.perfiles.

# 4) Comprobante unico y con entropia minima.
psql "$SUPABASE_DB_URL" -c "
  select id, length(comprobante_codigo) as len
  from public.reservas
  where length(comprobante_codigo) < 12
  limit 5;
"
# Esperado: 0 filas.

# 5) Secretos en el repo (ultima linea de defensa).
gitleaks detect --source . --verbose --no-banner
# Esperado: 0 hallazgos.
```

**RF/RN cubiertos por NEXORA spec:**

- RF02 (autenticacion), RF03 (recuperacion de contrasena), RF13 (comprobante de reserva), RNF01 (hash + salt), RNF04 (HTTPS/TLS), RNF05 (proteccion de datos personales — Ley 1581/2012 / GDPR).

---

## A05:2025 - Injection

**Que es:** inyeccion de codigo malicioso interpretado por el backend: SQL, NoSQL, LDAP, OS command, ORM, template engine, header HTTP, XSS via renderizado. La causa raiz suele ser concatenacion de strings de usuario en una consulta o en un render sin escape.

**Como nos afecta NEXORA:** cualquier Server Action o Edge Function que arme una consulta a partir de parametros del request es candidata. La superficie concreta: busqueda de espacios con filtros, generacion de reportes con `LIKE`, insercion de descripciones de novedad (RF19), nombre de usuario, motivo de reserva. Tambien XSS via Server Components si un campo se renderiza con `dangerouslySetInnerHTML` o si un redirect acepta un path controlado por el usuario.

**Mitigaciones implementadas (estado actual):**

| Control | Capa | Archivo/ubicacion | Verificado por |
|---|---|---|---|
| Todas las entradas validadas con esquemas Zod antes de cualquier operacion: `usuarios`, `espacios`, `inventario`, `reservas`, `novedades` | Next.js + Edge Function | `/home/travis/Juli/nexora_proyectofinal/apps/web/lib/validations/usuarios.ts`, `espacios.ts`, `inventario.ts`, `reservas.ts`, `novedades.ts` | Tests unitarios `apps/web/tests/unit/validations/` (pendiente) |
| Consultas Supabase usan API fluent con operadores (`.eq()`, `.select()`, `.in()`) — NUNCA concatenacion de strings en SQL crudo | Cliente Supabase | `apps/web/lib/supabase/server.ts` + `supabase/functions/_shared/supabase.ts` | Code review + `grep -r "from(\`" apps/web supabase/functions` no debe encontrar plantillas con interpolacion |
| `esquemaReserva` aplica `.refine` para validar `fecha_fin > fecha_inicio` (defensa contra payloads malformados) | Zod | `/home/travis/Juli/nexora_proyectofinal/apps/web/lib/validations/reservas.ts` lineas 26-29 | Unit tests |
| TypeScript estricto (`strict: true`) impide coercion implicita y reduce inyecciones por type confusion | TypeScript | `apps/web/tsconfig.json` (asumido) | `pnpm typecheck` |
| Defensa en profundidad: RLS en Postgres bloquea cualquier intento de escribir fuera de los registros autorizados incluso si la capa de aplicacion tiene un bug | RLS | `supabase/migrations/00000000000009_rls_policies.sql` | Test E2E con JWT de usuario no autorizado intentando insertar |
| Mensajes de error en espanol, sin filtrar SQL interno ni stack traces al cliente (RNF18) | Next.js + Edge Function | Patron consistente en `validations/*.ts` y Edge Functions | `pnpm test:unit -- sanitizacion` (pendiente) |
| No uso de `dangerouslySetInnerHTML` ni `eval`/`new Function` en el codigo del proyecto | Next.js | `apps/web/**` (asumido) | `grep -rE "dangerouslySetInnerHTML|eval\(|new Function\(" apps/web supabase/functions` debe ser vacio |
| Componentes shadcn/ui (Radix) escapan contenido por defecto en props como `children` | UI | Dependencias `@radix-ui/*` | Code review |

**Mitigaciones pendientes (gaps):**

- **HIGH** — Sin suite de tests de inyeccion SQL/XSS. Anadir `apps/web/tests/unit/injection/` con payloads canon (ej. `' OR '1'='1`, `<script>alert(1)</script>`, `{{constructor.constructor('return process')()}}`) contra cada endpoint.
- **HIGH** — Edge Functions usan `await req.json()` sin validacion con Zod (la mayoria tiene solo `if (!body.espacio_id ...)` manual). Mover los esquemas compartidos a `supabase/functions/_shared/validations.ts` y validar SIEMPRE antes de procesar.
- **MEDIUM** — El middleware redirige a `/login?redirect=<path>` con `path` controlado por el cliente (`request.nextUrl.pathname`). Validar que `redirect` sea una ruta interna y no un URL absoluto (open redirect / XSS via javascript:).
- **MEDIUM** — Sin Content-Security-Policy (CSP) definido. Una CSP estricta (`default-src 'self'; script-src 'self'; object-src 'none'`) mitiga XSS aunque un campo se renderice sin escape. Depende de A02.
- **LOW** — El campo `motivo` de reserva y `descripcion` de novedad (text libre, hasta 500-1000 chars) no se sanitiza para Markdown/HTML al renderizar. Validar que se renderiza como texto plano (`{motivo}` en JSX, no `dangerouslySetInnerHTML`).

**Reglas de codigo aplicables (REGLAS_IMPORTANTES.md):**

- Seccion 5.1 (TypeScript estricto): `strict: true`, `?.` y `??` obligatorios.
- Seccion 5.2 (Supabase y errores): preferir `maybeSingle()` o validaciones manuales cuando un resultado pueda no existir.
- Seccion 13 (Convenciones de codigo): comentarios directos y con proposito.

**Como verificar manualmente:**

```bash
# 1) Buscar patrones peligrosos en el codigo.
grep -rnE "dangerouslySetInnerHTML|eval\(|new Function\(|from\(`" \
  /home/travis/Juli/nexora_proyectofinal/apps/web \
  /home/travis/Juli/nexora_proyectofinal/supabase/functions
# Esperado: 0 coincidencias.

# 2) Probar inyeccion SQL via PostgREST (Supabase filtra caracteres peligrosos por defecto).
curl -sS -H "apikey: ${NEXT_PUBLIC_SUPABASE_ANON_KEY}" \
  -H "Authorization: Bearer <jwt-admin>" \
  "${NEXT_PUBLIC_SUPABASE_URL}/rest/v1/reservas?or=(estado.eq.confirmada,estado.eq.pendiente)&select=*&limit=1"
# Esperado: 200 OK con datos, no error de SQL.

# 3) Payload XSS en descripcion de novedad.
curl -sS -X POST -H "apikey: ${NEXT_PUBLIC_SUPABASE_ANON_KEY}" \
  -H "Authorization: Bearer <jwt-docente>" \
  -H "Content-Type: application/json" \
  -d '{
    "espacio_id":"<uuid>",
    "tipo_novedad":"dano",
    "descripcion":"<script>alert(1)</script> test"
  }' \
  "${NEXT_PUBLIC_SUPABASE_URL}/rest/v1/novedades"
# Esperado: 201 Created, el texto se guarda literal; al renderizar
# via {descripcion} en JSX no se ejecuta.

# 4) Open redirect via middleware.
curl -sI "http://localhost:3000/dashboard?redirect=https://atacante.example"
# Esperado (cuando se implemente fix): 400 o redirect al path interno.

# 5) Validar que Zod rechaza payload malformado.
node -e "
  const { esquemaReserva } = require('/home/travis/Juli/nexora_proyectofinal/apps/web/lib/validations/reservas.ts');
  const r = esquemaReserva.safeParse({ espacio_id: 'no-uuid', fecha_inicio: 'ayer', fecha_fin: 'hoy' });
  console.log(JSON.stringify(r.error?.format(), null, 2));
"
# Esperado: success=false con issues en espacio_id, fecha_inicio, fecha_fin.
```

**RF/RN cubiertos por NEXORA spec:**

- RF01 (registro de usuarios), RF07-RF13 (gestion espacios), RF14-RF20 (inventario), RF19 (novedades), RNF18 (mensajes de error en espanol), RNF21 (estandares de codificacion), RNF23 (logs de errores y eventos).

---

## A06:2025 - Insecure Design

**Que es:** fallas de diseno que no pueden arreglarse solo con implementacion correcta. Incluye ausencia de modelado de amenazas, reglas de negocio mal definidas, controles que asumen confianza, abuso de funcionalidades (rate limiting ausente, monetizacion abusiva, scraping), y falta de separacion de responsabilidades entre capas.

**Como nos afecta NEXORA:** plataforma con 5 modulos (M1-M5) y 10 reglas de negocio (RN1-RN10) que requieren diseno cuidadoso: aprobacion de externos (RN4), auto-finalizacion de reservas (RN8), restricciones de inventario, dashboard de reportes (RN10). Un diseno inseguro podria permitir: (a) external aprobar sus propias reservas externas saltando el flujo, (b) manipular inventario sin trazabilidad, (c) generar reportes con datos de PII sin control, (d) reservar mas alla del horario global (RF25).

**Mitigaciones implementadas (estado actual):**

| Control | Capa | Archivo/ubicacion | Verificado por |
|---|---|---|---|
| Modelado por modulos: M1 Usuarios, M2 Espacios, M3 Inventario, M4 Reservas, M5 Reportes — separacion clara de responsabilidades | Arquitectura | `/home/travis/Juli/nexora_proyectofinal/docs/ARQUITECTURA.md` + seccion 1.4 del spec | Code review cruzado |
| RN3 (no solapamiento) enforced en 3 capas: Edge Function (`validar-reserva`), trigger SQL (no implementado aun), indice GiST en BD | Edge Function + Postgres | `/home/travis/Juli/nexora_proyectofinal/supabase/functions/validar-reserva/index.ts` + `/home/travis/Juli/nexora_proyectofinal/supabase/migrations/00000000000005_reservas.sql` | Tests E2E con reservas concurrentes |
| RN4 (externo → pendiente) enforced por trigger `reservas_force_estado_externo` — no depende de la UI | Postgres trigger | `00000000000005_reservas.sql` lineas 70-94 | Inserts directos via PostgREST |
| RN8 (auto-finalizacion) implementado como Edge Function invocada por `pg_cron` o GitHub Actions | Edge Function | `/home/travis/Juli/nexora_proyectofinal/supabase/functions/finalizar-reservas-vencidas/index.ts` (stub) | Cron job + verificacion de reservas `finalizada` |
| RN10 (reportes solo admin/rector) enforced por RLS en vistas y policies de `reporte-ocupacion`/`reporte-inventario`/`reporte-novedades` | RLS | `00000000000009_rls_policies.sql` + Edge Functions de reporte | Tests con JWT de docente intentando descargar reporte |
| Defensa en profundidad: validacion Zod (capa Next.js) + validacion en Edge Function + RLS en BD — tres capas para una misma regla | Multiple layers | Combinacion de `apps/web/lib/validations/`, `supabase/functions/`, `supabase/migrations/00000000000009_rls_policies.sql` | Tests de penetracion simulados |
| RF25 (horarios globales configurable) implementado como tabla `configuracion_sistema` con RLS solo-lectura para usuarios y solo-escritura admin | DB + RLS | `00000000000009_rls_policies.sql` lineas 246-252 | `update configuracion_sistema set ...` con JWT de docente debe fallar |
| Catalogo de roles en BD (`public.roles`) — no hay "magic strings" dispersos en el codigo | BD | `/home/travis/Juli/nexora_proyectofinal/supabase/migrations/00000000000001_roles_y_permisos.sql` | Code review de validaciones Zod |
| Sin funcionalidad de auto-registro abierto: la creacion de usuarios es exclusiva del admin (RF01) | RLS + UI | `00000000000009_rls_policies.sql` politica `perfiles_admin_all` | Tests con intento de auto-registro |

**Mitigaciones pendientes (gaps):**

- **HIGH** — Modelado de amenazas STRIDE no documentado. Crear `docs/THREAT_MODEL.md` con diagrama de flujo de datos (DFD nivel 0 y 1), lista de amenazas por componente, y mitigaciones aplicadas/pendientes.
- **HIGH** — Edge Function `validar-reserva` es stub: no implementa el INSERT ni verifica que el solicitante no haya alcanzado el maximo de reservas concurrentes (anti-abuso). Anadir rate limiting a nivel de usuario (ej. max 5 reservas activas simultaneas).
- **HIGH** — Edge Function `aprobar-reserva-externa` es stub: no impide que el aprobador sea el mismo solicitante (separacion de responsabilidades). Anadir `with check (aprobada_por <> usuario_id)`.
- **MEDIUM** — Sin rate limiting global (login, signup, exports). Anadir middleware de Next.js con `rate-limiter-flexible` y `UPSTASH_REDIS` (o tabla en Supabase como fallback).
- **MEDIUM** — `consultar espacios disponibles` (CU09, RF09) sin proteccion contra scraping masivo: un actor podria enumerar todos los espacios en poco tiempo. Documentar limite y considerar CAPTCHA en deploys publicos.
- **MEDIUM** — Abuso de recuperacion de contrasena (RF03): sin rate limit por correo, un atacante podria enviar miles de emails de recuperacion. Anadir rate limit (1 request / 5 min / email).
- **LOW** — Documentar casos de abuso especificos (abuse cases) por modulo en `docs/ABUSE_CASES.md`.

**Reglas de codigo aplicables (REGLAS_IMPORTANTES.md):**

- Seccion 7 (Edge Functions): "Las funciones deben validar payloads, autorizacion y errores, y respetar las politicas RLS".
- Seccion 6 (Politicas RLS): "Probar politicas con usuarios de cada rol; no validar autorizacion unicamente desde la interfaz".
- Seccion 9 (Flujo SDD): no iniciar implementacion de modulo sin requisitos, escenarios de aceptacion y diseno aprobados.

**Como verificar manualmente:**

```bash
# 1) Confirmar que un docente no puede insertar en configuracion_sistema.
TOKEN_DOCENTE="<jwt-docente>"
psql "$SUPABASE_DB_URL" -c "
  -- No usar psql con service_role. Mejor via REST.
"
curl -sS -X PATCH \
  -H "apikey: ${NEXT_PUBLIC_SUPABASE_ANON_KEY}" \
  -H "Authorization: Bearer ${TOKEN_DOCENTE}" \
  -H "Content-Type: application/json" \
  -d '{"valor":"{\"horario_inicio\":\"00:00\"}"}' \
  "${NEXT_PUBLIC_SUPABASE_URL}/rest/v1/configuracion_sistema?id=eq.horario_global"
# Esperado: 401 o 403 (RLS policy config_admin_write no se cumple).

# 2) Confirmar que trigger RN4 sigue activo.
psql "$SUPABASE_DB_URL" -c "
  select trigger_name, event_manipulation, action_timing
  from information_schema.triggers
  where event_object_table = 'reservas' and trigger_name = 'trg_reservas_force_estado_externo';
"
# Esperado: 1 fila con BEFORE INSERT.

# 3) Probar RN3: dos reservas solapadas.
psql "$SUPABASE_DB_URL" -c "
  -- Solo valido si ya existe la funcion reservas_solapa o exclusion constraint.
  -- Ver queries en validar-reserva/index.ts.
"
# Esperado: la segunda insercion falla con codigo 23P01 o similar.

# 4) Verificar que la validacion de horario global se aplica (pendiente de implementar).
grep -rn "horario_inicio\|horario_fin\|configuracion_sistema" \
  /home/travis/Juli/nexora_proyectofinal/supabase/functions
# Esperado: al menos una referencia en validar-reserva cuando se implemente.
```

**RF/RN cubiertos por NEXORA spec:**

- RF01-RF05 (gestion usuarios con roles diferenciados), RF11 (no reservas duplicadas), RF24 (aprobacion de externas), RF25 (configuracion de horarios), RN3, RN4, RN5, RN8, RN10.

---

## A07:2025 - Authentication Failures

**Que es:** confirmacion de identidad debil: contrasenas debiles, sin MFA, sin proteccion contra credential stuffing, sesiones sin expiracion, tokens sin rotacion, recuperacion de contrasena insegura, exposicion de credenciales en URL/logs.

**Como nos afecta NEXORA:** maneja autenticacion para cuatro roles (RF01-RF05). El inicio de sesion es la puerta de entrada: si falla, se compromete toda la plataforma. Casos especificos: contrasenas debiles permitidas, sin proteccion contra fuerza bruta efectiva (5 intentos segun RNF03), sesiones que no expiran, JWT en localStorage accesible por XSS, recuperacion de contrasena que filtra informacion.

**Mitigaciones implementadas (estado actual):**

| Control | Capa | Archivo/ubicacion | Verificado por |
|---|---|---|---|
| Autenticacion gestionada por Supabase Auth: hash bcrypt + sal, verificacion contra `auth.users` | Supabase Auth | `auth.users.encrypted_password` (gestion interna) | Crear usuario y verificar imposibilidad de login con password incorrecta |
| Sesiones en cookies HTTP-only, no en `localStorage` | `@supabase/ssr` | `/home/travis/Juli/nexora_proyectofinal/apps/web/lib/supabase/server.ts` lineas 17-37 | DevTools → Application → Storage |
| Cierre de sesion automatico por inactividad (RNF02): politica de `access_token_ttl` y `refresh_token_ttl` configurable en Supabase Auth | Supabase Auth config | `supabase/config.toml` (pendiente confirmar TTL exacto) | `select * from auth.sessions limit 1;` muestra expiracion |
| Tabla `public.sesiones` con campos `exito`, `motivo_fallo`, `ip`, `user_agent` para bitacora (RF06) | Postgres | `/home/travis/Juli/nexora_proyectofinal/supabase/migrations/00000000000002_usuarios.sql` lineas 49-67 | Inserts desde trigger de Auth o Edge Function |
| Politica de recuperacion de contrasena (RF03) via Supabase Auth (`resetPasswordForEmail`) — envia correo con token de un solo uso | Supabase Auth | Por implementar Server Action | E2E Playwright |
| Bloqueo de cuenta tras 5 intentos fallidos (RNF03) — politica configurable en Supabase Auth (`auth.rate_limits` o tabla custom) | Supabase Auth config | `supabase/config.toml` (pendiente) | Tests E2E con 5 passwords incorrectas |
| Middleware refresca la sesion en cada request y redirige a `/login` si no hay usuario (RF02) | Next.js middleware | `/home/travis/Juli/nexora_proyectofinal/apps/web/middleware.ts` + `apps/web/lib/supabase/middleware.ts` | E2E con sesion expirada |
| Tabla `public.perfiles` con campo `activo boolean` para suspender cuentas sin borrarlas (RF05) | Postgres | `00000000000002_usuarios.sql` linea 20 | Login de usuario con `activo=false` debe fallar |
| Documentacion de matriz de recuperacion de contrasena y flujo de cuenta bloqueada (ver `docs/RBAC.md`) | Documentacion | `/home/travis/Juli/nexora_proyectofinal/docs/RBAC.md` | Code review |

**Mitigaciones pendientes (gaps):**

- **HIGH** — Sin MFA (Multi-Factor Authentication) habilitado. Supabase Auth soporta TOTP out-of-the-box pero requiere activacion. Activar en `supabase/config.toml` y documentar onboarding para usuarios admin.
- **HIGH** — Sin politicas de contrasena fuerte: longitud minima, complejidad, lista de contrasenas comunes. Supabase Auth permite configurar `auth.password_min_length` y reglas custom via Hooks. Anadir minimo 10 caracteres y validar contra top 1000 peores contrasenas.
- **HIGH** — `public.sesiones` existe pero no hay trigger automatico que registre cada login/logout. Anadir trigger en `auth.users` o Edge Function invocada desde Server Action `login`.
- **HIGH** — Sin rate limiting en endpoints de auth (login, signup, recuperacion). Un atacante puede enumerar usuarios via `/auth/v1/signup` o `/auth/v1/token`. Anadir rate limit (5 req / min / IP).
- **MEDIUM** — Sin dashboard de sesiones activas para que el usuario cierre sesiones sospechosas (RF06 implica auditoria, no necesariamente autogestion).
- **MEDIUM** — Flujo de recuperacion de contrasena (RF03) no implementado en codigo: solo esta la migration de tabla. Crear Server Action que llame a `supabase.auth.resetPasswordForEmail()` y pagina `/recuperar-contrasena`.
- **MEDIUM** — Sesion sin verificacion de dispositivo: misma cuenta puede loguearse simultaneamente en N dispositivos sin alerta. Considerar `refresh_token_rotation`.
- **LOW** — Politica de contrasena debil: campo `auth.email_change_token_current` o similar no documentado en nuestro repo. Anadir politica clara de cambio obligatorio cada 180 dias para admin/rector.

**Reglas de codigo aplicables (REGLAS_IMPORTANTES.md):**

- Seccion 6 (Politicas RLS): "Las politicas de reservas para docentes deben restringir el acceso con `usuario_id = auth.uid()`".
- Seccion 5.2 (Supabase y errores): preferir `maybeSingle()` y bloques `try/catch` granulares.
- Seccion 5.1 (TypeScript estricto): mensajes de error en espanol sin filtrar detalles tecnicos.

**Como verificar manualmente:**

```bash
# 1) Login con credenciales incorrectas (debe ser 400 o 401, no 500).
curl -sS -X POST "${NEXT_PUBLIC_SUPABASE_URL}/auth/v1/token?grant_type=password" \
  -H "apikey: ${NEXT_PUBLIC_SUPABASE_ANON_KEY}" \
  -H "Content-Type: application/json" \
  -d '{"email":"no-existe@example.com","password":"incorrecta"}'
# Esperado: 400 con "Invalid login credentials" o mensaje equivalente.

# 2) Verificar cookies HttpOnly y Secure.
curl -sI -c - -X POST "${NEXT_PUBLIC_SUPABASE_URL}/auth/v1/token?grant_type=password" \
  -H "apikey: ${NEXT_PUBLIC_SUPABASE_ANON_KEY}" \
  -H "Content-Type: application/json" \
  -d '{"email":"<valido>","password":"<valido>"}' | grep -iE "set-cookie|httponly|secure"
# Esperado: HttpOnly presente.

# 3) Inserts en sesiones (simular login exitoso).
psql "$SUPABASE_DB_URL" -c "
  insert into public.sesiones (usuario_id, ip, user_agent, exito)
  values ('<uuid>', '127.0.0.1', 'curl/test', true)
  returning id, fecha_hora;
"
# Esperado: 1 fila. Confirmar que politicas RLS permiten al propio usuario
# ver esta fila pero no la de otro (probar con JWT de otro usuario via API).

# 4) Verificar bloqueo tras 5 intentos (si esta configurado).
for i in 1 2 3 4 5 6; do
  curl -sS -X POST "${NEXT_PUBLIC_SUPABASE_URL}/auth/v1/token?grant_type=password" \
    -H "apikey: ${NEXT_PUBLIC_SUPABASE_ANON_KEY}" \
    -H "Content-Type: application/json" \
    -d '{"email":"victima@example.com","password":"incorrecta"}' \
    -o /dev/null -w "intento $i: %{http_code}\n"
done
# Esperado: 6to intento devuelve 429 Too Many Requests (cuando se implemente).

# 5) Comprobar que contrasenas no se exponen en logs.
grep -rE "password.*=.*['\"]" /home/travis/Juli/nexora_proyectofinal/apps/web \
  /home/travis/Juli/nexora_proyectofinal/supabase/functions 2>/dev/null | grep -v test
# Esperado: solo asignaciones a variables de formulario, no a logs.
```

**RF/RN cubiertos por NEXORA spec:**

- RF01 (registro de usuarios), RF02 (autenticacion con credenciales unicas), RF03 (recuperacion de contrasena), RF04 (acceso restringido por rol), RF05 (gestion de cuentas), RF06 (historial de sesiones), RNF01 (hash + salt), RNF02 (15 min de inactividad), RNF03 (5 intentos fallidos), RNF05 (proteccion de datos personales).

---

## A08:2025 - Software or Data Integrity Failures

**Que es:** asuncion de que datos, codigo, dependencias o actualizaciones son confiables sin verificacion. Incluye: actualizaciones automaticas sin firma, plugins de CI/CD inseguros, deserializacion insegura, falta de verificacion de integridad en CDNs, Webhooks sin firma, datos de entrada sin validar que son luego consumidos por otra capa (sourcing).

**Como nos afecta NEXORA:** la plataforma se compone de multiples artefactos que deben mantener integridad: `pnpm-lock.yaml` (dependencias), Edge Functions desplegadas (Deno no las firma por defecto), Webhooks de Supabase (Auth hooks, Database webhooks), datos JSONB en `notificaciones.metadata` o `inventario_historial.valor_anterior`/`valor_nuevo`, migraciones SQL ejecutadas en orden (sourcing), respuestas de la API REST que se asumen validas sin re-validar.

**Mitigaciones implementadas (estado actual):**

| Control | Capa | Archivo/ubicacion | Verificado por |
|---|---|---|---|
| `pnpm-lock.yaml` trackeado en Git y usado con `--frozen-lockfile` en scripts | pnpm | `/home/travis/Juli/nexora_proyectofinal/pnpm-lock.yaml` + `scripts/setup.sh` | `git diff pnpm-lock.yaml` en PRs debe ser revisado |
| Migraciones SQL con nombres `0000000000000N_*.sql` que imponen orden estricto (N monotonico) | Supabase migrations | `/home/travis/Juli/nexora_proyectofinal/supabase/migrations/` | `ls supabase/migrations/` debe mostrar orden numerico |
| RLS en `inventario_items` y `inventario_historial` impide que un docente modifique items sin autorizacion; historial es inmutable (sin UPDATE/DELETE policies) | RLS | `/home/travis/Juli/nexora_proyectofinal/supabase/migrations/00000000000009_rls_policies.sql` lineas 126-138 | Intento de UPDATE en `inventario_historial` con JWT no-admin debe fallar |
| Triggers SQL controlan transiciones de estado (`set_updated_at`, `reservas_force_estado_externo`) — no se puede saltar el flujo | Postgres triggers | `00000000000000_init.sql` + `00000000000005_reservas.sql` | Test E2E |
| Validacion Zod en `apps/web/lib/validations/` y replica logica en Edge Functions (defensa en profundidad) | Multiple layers | `apps/web/lib/validations/*.ts` | Unit tests |
| Dependencias Deno pinneadas por version exacta en imports: `https://esm.sh/@supabase/supabase-js@2.45.4` | Edge Function imports | `/home/travis/Juli/nexora_proyectofinal/supabase/functions/_shared/supabase.ts` linea 5 | Code review de cada import nuevo |
| Sin uso de `JSON.parse` directo sobre entrada de usuario sin validacion: Edge Functions usan `await req.json()` y luego validan campos (mejora pendiente: Zod) | Edge Function | `supabase/functions/validar-reserva/index.ts` linea 25 | Tests con payloads malformados |
| Tabla `inventario_historial` solo permite SELECT e INSERT (politicas RLS): UPDATE/DELETE denegados por defecto | RLS | `00000000000009_rls_policies.sql` lineas 126-138 | `update inventario_historial set ...` debe ser 0 rows affected |
| Sin uso de `eval`, `Function constructor`, ni deserializacion de objetos no tipados en el codigo | Next.js + Deno | `apps/web/**` + `supabase/functions/**` | `grep -rE "eval\\(|new Function\\(|deserialize" apps/web supabase/functions` debe ser vacio |

**Mitigaciones pendientes (gaps):**

- **HIGH** — Sin verificacion automatica de integridad del lockfile en CI: un PR podria cambiar `pnpm-lock.yaml` sin cambiar `package.json` (o viceversa). Anadir step `pnpm install --frozen-lockfile` que falle si hay drift.
- **HIGH** — Edge Functions sin `Zod` validation en payload (solo chequeos manuales). Anadir `supabase/functions/_shared/validations.ts` con esquemas compartidos (importados desde `apps/web/lib/validations/` o duplicados minimamente).
- **MEDIUM** — Sin verificacion de firma en webhooks de Supabase (cuando se configuren Auth Hooks o Database Webhooks). Anadir validacion de header `X-Supabase-Signature` en el receptor.
- **MEDIUM** — `JSONB` en `notificaciones.metadata` y `inventario_historial.valor_*` se inserta sin esquema: una aplicacion que escribe puede corromper el formato. Considerar un `CHECK (jsonb_typeof(metadata) = 'object')` y documentar la estructura esperada en el README de cada modulo.
- **MEDIUM** — Sin `pnpm audit signatures` ni `pnpm install --frozen-lockfile` obligatorio en CI local antes de mergear. Anadir pre-push hook.
- **LOW** — Deno Edge Functions se desplegan via `supabase functions deploy` sin firma visible. Considerar `deno.lock` para reproducir el bundle de dependencias.

**Reglas de codigo aplicables (REGLAS_IMPORTANTES.md):**

- Seccion 14.3 (Configuracion obligatoria): `pnpm-lock.yaml` trackeado en Git.
- Seccion 11 (Anti-duplicacion): extraer logica compartida a `_shared/`.
- Seccion 7 (Edge Functions): "La logica compartida debe ubicarse en `supabase/functions/_shared/` sin duplicar clientes ni validadores".

**Como verificar manualmente:**

```bash
# 1) Drift del lockfile.
pnpm install --frozen-lockfile
# Esperado: exit code 0, sin warnings. Si hay drift, exit 1.

# 2) Orden de migraciones.
ls /home/travis/Juli/nexora_proyectofinal/supabase/migrations | sort
# Esperado: 00000000000000_init.sql ... 00000000000009_rls_policies.sql.

# 3) Bloqueo de UPDATE en inventario_historial.
curl -sS -X PATCH \
  -H "apikey: ${NEXT_PUBLIC_SUPABASE_ANON_KEY}" \
  -H "Authorization: Bearer <jwt-admin>" \
  -H "Content-Type: application/json" \
  -d '{"descripcion":"modificado"}' \
  "${NEXT_PUBLIC_SUPABASE_URL}/rest/v1/inventario_historial?id=eq.<uuid>"
# Esperado (con policy correcta): 0 rows affected o 403.

# 4) Verificar que dependencias Deno estan pinneadas.
grep -rE "from \"https://esm.sh/" /home/travis/Juli/nexora_proyectofinal/supabase/functions
# Esperado: todas con @<version> explicita.

# 5) Detectar deserializacion insegura.
grep -rnE "JSON\.parse\([^)]*req\.|eval\(" \
  /home/travis/Juli/nexora_proyectofinal/apps/web \
  /home/travis/Juli/nexora_proyectofinal/supabase/functions
# Esperado: solo `await req.json()` con try/catch y validacion posterior.
```

**RF/RN cubiertos por NEXORA spec:**

- RF20 (historial de inventario con trazabilidad), RN5 (no eliminar espacios con reservas), RN6 (toda modificacion registrada en historial), RNF14 (integridad transaccional), RNF21 (estandares de codificacion).

---

## A09:2025 - Security Logging and Alerting Failures

**Que es:** insuficiente registro de eventos de seguridad o ausencia de alertas que permitan detectar y responder a incidentes. Incluye: no registrar logins, no alertar sobre fuerza bruta, no guardar pistas de auditoria, logs que se sobrescriben rapido, falta de correlacion entre eventos, sin plan de respuesta a incidentes.

**Como nos afecta NEXORA:** cinco modulos con eventos criticos: login (RF06), reservas (RF10-RF25), novedades (RF19), inventario (RF14-RF20), aprobaciones (RF24, RN4). Sin logging efectivo, un incidente de seguridad (cuenta comprometida, reserva fraudulenta, robo de inventario) no podra investigarse ni atribuirse responsabilidad.

**Mitigaciones implementadas (estado actual):**

| Control | Capa | Archivo/ubicacion | Verificado por |
|---|---|---|---|
| Tabla `public.sesiones` con campos `usuario_id`, `ip`, `user_agent`, `exito`, `motivo_fallo`, `fecha_hora` para bitacora de autenticacion (RF06) | Postgres | `/home/travis/Juli/nexora_proyectofinal/supabase/migrations/00000000000002_usuarios.sql` lineas 49-67 | Query `select count(*) from sesiones;` |
| Tabla `public.notificaciones` con `metadata jsonb` para bandeja in-app y registro de eventos al usuario (RF19, RF25) | Postgres | `/home/travis/Juli/nexora_proyectofinal/supabase/migrations/00000000000006_novedades.sql` lineas 37-51 | E2E Playwright |
| Tabla `public.inventario_historial` registra cada cambio de inventario con `usuario_id`, `fecha`, `tipo_cambio`, `valor_anterior`, `valor_nuevo` (RF20) | Postgres | `/home/travis/Juli/nexora_proyectofinal/supabase/migrations/00000000000004_inventario.sql` lineas 45-63 | E2E: crear item → verificar fila en historial |
| Tabla `public.reservas` con campos `created_at`, `updated_at`, `created_by` (en politicas), `aprobada_por` para trazabilidad de aprobaciones (RF13, RF24) | Postgres | `00000000000005_reservas.sql` | Inserts y updates dejan rastro |
| Triggers SQL `set_updated_at` dejan marca de tiempo en cada UPDATE | Postgres trigger | `00000000000000_init.sql` lineas 89-97 | `select updated_at from reservas where id=...;` |
| Mensajes de error en espanol sin filtrar stack traces tecnicos al cliente (RNF18) — evita exposicion de informacion que ayude a un atacante | Next.js + Zod | `apps/web/lib/validations/*.ts` | E2E |
| RNF15 (notificacion automatica al equipo tecnico ante caidas) — pendiente integrar Sentry/Logflare | Documentado en spec | `/home/travis/Juli/nexora_proyectofinal/docs/Sistema_Gestion_Recursos_Institucionales.docx.md` seccion 3 RNF15 | (ver gaps) |
| Hooks de Supabase Auth permiten registrar automaticamente cada login/registro/reset en `public.sesiones` | Supabase Auth Hooks | Por configurar | Smoke test E2E |

**Mitigaciones pendientes (gaps):**

- **HIGH** — Sin integracion de logging centralizado (Sentry, Logflare, Datadog, Axiom). Solo tenemos logs locales de Next.js. Configurar Sentry SDK en `apps/web/lib/observability/sentry.ts` y Deno logger en `supabase/functions/_shared/logger.ts`.
- **HIGH** — Hooks de Supabase Auth no configurados: `public.sesiones` queda vacia salvo que alguien inserte manualmente. Anadir Auth Hook `send_email` + `custom_access_token_hook` o un trigger en `auth.audit_log_entries` que replique a `public.sesiones`.
- **HIGH** — Sin alertas sobre eventos criticos: 5 intentos fallidos consecutivos (RNF03), login desde nueva geolocalizacion, eliminacion masiva de inventario, exportacion de reportes fuera de horario. Configurar alertas via Sentry/Email/Slack.
- **MEDIUM** — `public.sesiones` no purga automaticamente registros antiguos. Anadir job de archivado (ej. mover a tabla `sesiones_historico` o eliminar tras 1 ano) para evitar crecimiento ilimitado.
- **MEDIUM** — Logs de Edge Functions en stdout solo visibles en el dashboard de Supabase. Anadir structured logging (`{level, ts, request_id, evento, usuario_id, ...}`) parseable.
- **MEDIUM** — Sin deteccion de anomalias: logins a horas inusuales, reservas masivas por un solo usuario, edicion frecuente de inventario. Anadir vistas materializadas y consultas programadas.
- **LOW** — Sin plan de respuesta a incidentes documentado. Crear `docs/INCIDENT_RESPONSE.md` con runbooks para: cuenta admin comprometida, fuga de `service_role`, RLS policy mal configurada.

**Reglas de codigo aplicables (REGLAS_IMPORTANTES.md):**

- Seccion 5.2 (Supabase y errores): "Usar bloques `try/catch` granulares y registrar solo informacion no sensible".
- Seccion 7 (Edge Functions): cada EF debe tener un `README.md` que cite el RF, RN y RNF que implementa.
- Seccion 2 (Changelog): todo cambio debe quedar registrado.

**Como verificar manualmente:**

```bash
# 1) Conteo actual de sesiones registradas.
psql "$SUPABASE_DB_URL" -c "select count(*) as total, count(*) filter (where exito) as exitosos, count(*) filter (where not exito) as fallidos from public.sesiones;"

# 2) Ultimos 10 eventos (vista operacional).
psql "$SUPABASE_DB_URL" -c "
  select fecha_hora, usuario_id, ip, exito, motivo_fallo
  from public.sesiones
  order by fecha_hora desc
  limit 10;
"

# 3) Notificaciones de un usuario.
psql "$SUPABASE_DB_URL" -c "
  select fecha, tipo, leida
  from public.notificaciones
  where usuario_id = '<uuid>'
  order by fecha desc
  limit 20;
"

# 4) Historial de cambios en un item de inventario.
psql "$SUPABASE_DB_URL" -c "
  select fecha, tipo_cambio, usuario_id, valor_anterior, valor_nuevo
  from public.inventario_historial
  where item_id = '<uuid>'
  order by fecha desc;
"

# 5) Verificar que logs NO contienen PII ni secretos.
grep -rnE "password|secret|api_key|encrypted" \
  /home/travis/Juli/nexora_proyectofinal/apps/web \
  /home/travis/Juli/nexora_proyectofinal/supabase/functions 2>/dev/null \
  | grep -iE "console\.|logger\.|Deno\.stdout|print\("
# Esperado: 0 o solo referencias a nombres de variables, no valores.
```

**RF/RN cubiertos por NEXORA spec:**

- RF06 (historial de sesiones), RF19 (notificaciones al admin por novedad), RF20 (historial de inventario), RNF09 (dashboard carga en 3s), RNF15 (notificar al equipo tecnico ante caidas), RNF23 (logs detallados de errores y eventos criticos), RNF25 (documentacion tecnica actualizada).

---

## A10:2025 - Mishandling of Exceptional Conditions

**Que es:** manejo incorrecto de errores, excepciones, fallos de red, condiciones de carrera, timeouts, o eventos inesperados. Incluye: mensajes de error que filtran informacion, transacciones parcialmente aplicadas, recursos no liberados, falta de reintentos, "fail open" donde deberia ser "fail closed", perdida de datos por no manejar SIGTERM.

**Como nos afecta NEXORA:** plataforma con multiples integraciones (Supabase Auth, Postgres, Deno, PWA service worker). Una excepcion no manejada puede: dejar una reserva en estado inconsistente (RF11, RN3 fallida a medias), exponer stack traces al usuario, agotar conexiones de BD por no cerrar el pool, fallar en PWA mostrando UI rota.

**Mitigaciones implementadas (estado actual):**

| Control | Capa | Archivo/ubicacion | Verificado por |
|---|---|---|---|
| Edge Functions validan `req.method` antes de procesar y responden JSON con status HTTP correcto (400, 405, 409, 500) | Edge Function | `/home/travis/Juli/nexora_proyectofinal/supabase/functions/validar-reserva/index.ts` lineas 19-21, 27, 41-45, 60-81 | Unit tests E2E con payloads invalidos |
| Bloques `try/catch` en `await req.json()` para evitar crash por JSON malformado | Edge Function | `validar-reserva/index.ts` lineas 23-28, `aprobar-reserva-externa/index.ts` lineas 27-35 | Test con payload no-JSON |
| Validacion explicita de env vars en arranque del cliente: si falta `NEXT_PUBLIC_SUPABASE_URL` o `NEXT_PUBLIC_SUPABASE_ANON_KEY` se lanza `Error` | Next.js runtime | `/home/travis/Juli/nexora_proyectofinal/apps/web/lib/supabase/client.ts` lineas 14-19, `server.ts` lineas 13-15 | Tests unitarios (pendiente) |
| `try/catch` en `cookies.set` dentro de Server Components (que no pueden setear cookies): silencio y delega al middleware | Next.js server | `apps/web/lib/supabase/server.ts` lineas 22-35 | E2E con cookies expiradas |
| Mensajes de error en espanol, sin filtrar detalles tecnicos (RNF18) | Zod + Edge Function | `apps/web/lib/validations/*.ts` | Unit tests |
| TypeScript estricto impide `null`/`undefined` no chequeados que harian fallar el render | TypeScript | `apps/web/tsconfig.json` (asumido strict) | `pnpm typecheck` |
| `useToaster` o equivalentes pueden mostrar mensajes amigables al usuario (pendiente conectar `<Toaster />`) | UI | `apps/web/lib/hooks/use-toast.ts` (stub) | E2E |
| Validacion Zod con `.refine` para invariantes de negocio (ej. `fecha_fin > fecha_inicio` en reservas) | Zod | `/home/travis/Juli/nexora_proyectofinal/apps/web/lib/validations/reservas.ts` lineas 26-29 | Unit tests |
| Triggers SQL controlan transiciones de estado: `reservas_force_estado_externo` previene estados invalidos | Postgres trigger | `00000000000005_reservas.sql` | Test E2E |
| `chk_fechas` en reservas como constraint final de integridad | Postgres check | `00000000000005_reservas.sql` linea 22 | Inserts con `fecha_fin < fecha_inicio` fallan |

**Mitigaciones pendientes (gaps):**

- **HIGH** — Sin uso explicito de `maybeSingle()` en el codigo del proyecto (recomendado por REGLAS_IMPORTANTES seccion 5.2). `maybeSingle()` evita el error `PGRST116` cuando el resultado no existe; `single()` lanza excepcion. Anadir auditoria de queries `.single()` vs `.maybeSingle()`.
- **HIGH** — Edge Functions no tienen timeout explicito: Deno permite hasta 150s por default. Si una operacion cuelga (ej. RPC con lock), el cliente recibe 504 sin contexto. Anadir `AbortController` o `Promise.race` con timeout 30s.
- **HIGH** — Sin circuit breaker en cliente para Supabase: si la API cae, cada componente intenta reconectar y satura la red. Anadir helper `withRetry()` y mostrar UI degradada.
- **MEDIUM** — Mensajes de error de Supabase (PostgREST) a veces se exponen al usuario final. Anadir helper `traducirErrorSupabase()` que mapee codigos comunes a mensajes en espanol.
- **MEDIUM** — Sin retry automatico en operaciones idempotentes: crear reserva, registrar novedad. Si la red cae despues de procesar pero antes de recibir respuesta, el usuario no sabe si funciono. Implementar idempotency keys.
- **MEDIUM** — PWA service worker puede atrapar errores y mostrar UI cached obsoleta. Anadir banner "Estas viendo una version cacheada, intenta recargar" via Workbox.
- **LOW** — Sin `global error handler` en Next.js: errores no capturados en Server Components se loguean a stderr pero no se notifican. Anadir `app/error.tsx` y `app/global-error.tsx`.

**Reglas de codigo aplicables (REGLAS_IMPORTANTES.md):**

- Seccion 5.1 (TypeScript y datos externos): "Usar `?.` y `??` obligatoriamente al acceder a datos opcionales".
- Seccion 5.2 (Supabase y errores): "Manejar errores de Supabase de forma explicita; no asumir que `data` existe" y "Preferir `maybeSingle()` o validaciones manuales cuando un resultado pueda no existir".
- Seccion 7 (Edge Functions): "Las funciones deben validar payloads, autorizacion y errores, y respetar las politicas RLS".

**Como verificar manualmente:**

```bash
# 1) Buscar uso de .single() vs .maybeSingle() en el codigo.
grep -rnE "\.single\(\)|\.maybeSingle\(\)" \
  /home/travis/Juli/nexora_proyectofinal/apps/web \
  /home/travis/Juli/nexora_proyectofinal/supabase/functions 2>/dev/null
# Esperado: predominancia de .maybeSingle() en queries que puedan no devolver fila.

# 2) Probar Edge Function con payload invalido.
curl -sS -X POST "${SUPABASE_URL}/functions/v1/validar-reserva" \
  -H "apikey: ${NEXT_PUBLIC_SUPABASE_ANON_KEY}" \
  -H "Authorization: Bearer <jwt>" \
  -H "Content-Type: application/json" \
  -d 'esto no es json'
# Esperado: 400 con {"error":"JSON inválido."}, NO 500 con stack trace.

# 3) Probar validacion Zod en error handling.
node --input-type=module -e "
  import { esquemaReserva } from '/home/travis/Juli/nexora_proyectofinal/apps/web/lib/validations/reservas.ts';
  const r = esquemaReserva.safeParse({});
  console.log(r.success ? 'FAIL: no rechazo' : 'OK: rechazo correcto');
"

# 4) Verificar constraint check de fechas en BD.
psql "$SUPABASE_DB_URL" -c "
  insert into public.reservas (espacio_id, usuario_id, fecha_inicio, fecha_fin, comprobante_codigo)
  values ('<uuid-espacio>', '<uuid-usuario>', '2026-08-01 10:00Z', '2026-08-01 09:00Z', 'TEST-CHECK');
"
# Esperado: ERROR: new row for relation 'reservas' violates check constraint 'chk_fechas'.

# 5) Buscar patrones de fail-open (catch vacio que continua).
grep -rnE "catch\s*\(\s*\w*\s*\)\s*\{\s*\}" \
  /home/travis/Juli/nexora_proyectofinal/apps/web \
  /home/travis/Juli/nexora_proyectofinal/supabase/functions 2>/dev/null
# Esperado: solo donde el silencio es intencional (ej. cookie set en Server
# Component). Revisar caso por caso.
```

**RF/RN cubiertos por NEXORA spec:**

- RF13 (comprobante de reserva — manejo de error al generar), RF23 (finalizacion automatica), RNF11 (99% de disponibilidad), RNF14 (integridad transaccional), RNF18 (mensajes de error claros en espanol), RNF23 (logs detallados de errores).

---

## Controles cross-cutting (mapeo ASVS 4.0)

| ASVS 4.0 Chapter | NEXORA implementation | Status |
|---|---|---|
| V1 — Architecture | Monorepo pnpm, Next.js App Router, Supabase-only backend, Edge Functions Deno, PWA, separacion cliente/servidor en `apps/web/lib/supabase/`. ADR-001 a ADR-004 en `docs/MAPA_MAESTRO.md`. | Implementado |
| V2 — Authentication | Supabase Auth (bcrypt + sal), `@supabase/ssr` con cookies HTTP-only, middleware de refresh, recuperacion via `resetPasswordForEmail`, bloqueo tras 5 intentos (RNF03 configurable). MFA pendiente. | Parcial |
| V3 — Session Management | Cookies gestionadas por `@supabase/ssr`, expiracion configurable, middleware de Next refresca en cada request, tabla `public.sesiones` para bitacora. | Parcial |
| V4 — Access Control | RLS en 10 tablas (`00000000000009_rls_policies.sql`), helpers `is_admin()` e `is_rector_or_admin()`, matriz `docs/RBAC.md`, pruebas por rol pendientes. | Parcial |
| V5 — Validation, Sanitization, Encoding | Esquemas Zod en `apps/web/lib/validations/`, queries Supabase fluent (no concatenacion), `chk_fechas` en BD, XSS mitigado por Radix/shadcn. | Implementado |
| V6 — Cryptography | TLS 1.2+ en deploy, bcrypt para contrasenas, UUIDs v4, HTTPS obligatorio (RNF04). Cifrado en reposo gestionado por Supabase cloud. | Parcial |
| V7 — Error Handling | try/catch en Edge Functions, Zod `.refine` para invariantes, mensajes en espanol, constraints SQL como red de seguridad. `maybeSingle()` pendiente de auditar. | Parcial |
| V8 — Data Protection | PII en `public.perfiles` (documento, telefono, correo) sin cifrado a nivel campo; HTTPS en transito; backups de Supabase (RNF12). | Parcial |
| V9 — Communications | HTTPS forzado (RNF04), PWA service worker con Workbox runtime cache, CORS abierto en desarrollo (cerrar en produccion). Cabeceras HTTP de seguridad pendientes (A02). | Parcial |
| V10 — Malicious Code | Codigo fuente controlado en Git, sin minificado no firmado, sin uso de `eval`/`Function`, lockfile versionado. Code review obligatorio en PRs. | Implementado |
| V11 — Business Logic | RN3 enforced en 3 capas, RN4 en trigger SQL, RN8 en Edge Function + cron, RN10 en RLS de vistas de reporte. STRIDE no documentado. | Parcial |
| V12 — Files and Resources | PWA manifest declarado, icons placeholder (gap), uploads a Supabase Storage no usados en MVP, sin usuarios subiendo archivos publicos. | Parcial |
| V13 — API and Web Service | REST autogenerada por PostgREST, Edge Functions con validacion de metodo y payload, OpenAPI no generado automaticamente, versionado via migraciones. | Parcial |
| V14 — Configuration | `.env` ignorado, `.env.example` con placeholders, `packageManager` pinneado, `engines` declarados, secrets en git ignorados. `gitleaks` pendiente en CI. | Parcial |

---

## Pipeline de verificacion

```bash
# 0) Preparacion.
cd /home/travis/Juli/nexora_proyectofinal
corepack enable && corepack prepare pnpm@9.15.9 --activate

# 1) Deteccion de secretos en el codigo.
gitleaks detect --source . --verbose --no-banner

# 2) Escaneo de vulnerabilidades de dependencias (post-pnpm install).
pnpm install --frozen-lockfile
pnpm audit --prod --audit-level=high
pnpm dlx snyk test --severity-threshold=high 2>/dev/null  # si Snyk esta configurado

# 3) Tests unitarios de politicas RLS.
pnpm test:unit -- apps/web/tests/unit/rls

# 4) Tests de sanitizacion / inyeccion / XSS.
pnpm test:unit -- apps/web/tests/unit/sanitizacion

# 5) Tests E2E de flujos de autenticacion.
pnpm test:e2e -- apps/web/tests/e2e/auth

# 6) Escaneo baseline OWASP ZAP contra la app local (requiere Docker).
docker run --rm -t owasp/zap2docker-stable zap-baseline.py \
  -t http://localhost:3000 \
  -r zap-baseline-report.html \
  -I  # ignore warnings para MVP

# 7) Auditoria de seguridad con Lighthouse.
pnpm dlx lighthouse http://localhost:3000 --only-categories=security \
  --output=html --output-path=./lighthouse-security.html

# 8) Verificacion manual adicional (ver comandos por A0X arriba).
```

**Notas de ejecucion:**

- Los pasos 1, 2 y 3 deben ejecutarse en cada PR.
- Los pasos 4 y 5 en cada merge a `main`.
- Los pasos 6 y 7 semanalmente o antes de cada release.
- Si algun paso falla con severidad HIGH o CRITICAL, bloquear el PR/release hasta corregir.

---

## Herramientas usadas y por usar

| Herramienta | Proposito | Status | Notas |
|---|---|---|---|
| `gitleaks` | Deteccion de secretos | Manual (gated por PR) | Anadir pre-commit hook |
| `pnpm audit` | Vulnerabilidades de dependencias | Post-install | Bloqueante si severidad >= high |
| [Socket.dev](https://socket.dev) | Pre-revision de dependencias | Manual (obligatorio antes de `pnpm add`) | Politica REGLAS_IMPORTANTES seccion 14.4 |
| OWASP ZAP | Escaneo dinamico baseline | Por integrar | Paso 6 del pipeline |
| Snyk | Dependencias + codigo estatico | Opcional | Requiere token de proyecto |
| Sentry | Tracking de errores y performance | Por integrar | Configurar DSN en `.env` |
| Lighthouse | Auditoria de seguridad PWA | Por integrar en CI | Categorias security y pwa |
| ESLint security plugins | Analisis estatico | Por configurar | `eslint-plugin-security` |
| Deno lint | Lint para Edge Functions | Por configurar | `deno lint` en `supabase/functions/` |
| `psql` con queries de auditoria | Verificacion manual de RLS, constraints, datos | Disponible | Ver secciones A0X |

---

## Matriz de severidad para hallazgos

| Severidad | Defincion | SLA para fix |
|---|---|---|
| CRITICAL | Explotacion activa o riesgo de brecha de datos confirmado | 24 horas |
| HIGH | Explotable bajo condiciones especificas (rol especifico, ruta accesible) | 1 semana |
| MEDIUM | Riesgo bajo configuracion especifica o hardening pendiente | 1 mes |
| LOW | Mejor practica o endurecimiento no bloqueante | Proximo release |

**Reglas adicionales:**

- Cualquier hallazgo CRITICAL bloquea releases y deploys.
- Hallazgos HIGH con mas de 2 semanas abiertas requieren escalamiento y justificacion documentada.
- Hallazgos MEDIUM se consolidan en un backlog trimestral.
- Hallazgos LOW pueden cerrarse como `wontfix` con justificacion (ej. Tradeoff con UX).

---

## Como deben comportarse los agentes

Cuando CUALQUIER sub-agente en este proyecto (orquestador, `sdd-*`, executor, reviewer, agente externo) trabaje en codigo:

1. **Leer este documento primero** antes de escribir codigo que maneje auth, validacion, queries, o PII. La ignorancia de las mitigaciones existentes no es excusa para duplicar o contradecir controles.
2. **Referenciar este documento por path** (`/home/travis/Juli/nexora_proyectofinal/docs/OWASP.md`) en las descripciones de PR cuando los cambios sean relevantes a seguridad. Ejemplo: `Refs docs/OWASP.md#a01`.
3. **Si un cambio introduce una nueva superficie de control** (nuevo endpoint, nueva tabla, nueva Edge Function, nuevo campo con PII):
   - Actualizar la seccion A0X correspondiente con una nueva entrada en "Mitigaciones implementadas" (incluyendo Control, Capa, Archivo, Verificado por).
   - Si el cambio cierra un gap pendiente, moverlo de "Mitigaciones pendientes" a "Mitigaciones implementadas" con la prueba de verificacion.
   - Si el cambio abre un nuevo riesgo, anadirlo a "Mitigaciones pendientes" con la severidad adecuada.
4. **Si una nueva categoria A0X se vuelve aplicable** (ej. anadimos LLM/AI features, WebSockets, pagos): anadir una nueva subseccion siguiendo el mismo template (Que es / Como nos afecta / Implementadas / Pendientes / Reglas aplicables / Como verificar / RF-RN cubiertos).
5. **Prohibido relajar controles existentes** sin autorizacion explicita del usuario. Si una mitigacion resulta excesiva para el caso, documentar la justificacion en este documento y obtener firma del usuario.
6. **Code review**: cualquier reviewer que apruebe un PR con cambios en A0X areas DEBE haber leido este documento. Anadir check de lectura al template de PR.

**Comandos utiles para agentes:**

```bash
# Antes de mergear un PR con cambios de seguridad:
gitleaks detect --source . --verbose
pnpm audit --prod --audit-level=high
pnpm test:unit -- apps/web/tests/unit/rls
pnpm test:unit -- apps/web/tests/unit/sanitizacion
grep -rnE "service_role|SUPABASE_SERVICE_ROLE_KEY" apps/web/.next/ 2>/dev/null  # debe ser vacio
```

---

## Changelog tracking

Cada cambio relevante a seguridad en el codigo DEBE agregar una entrada en `/home/travis/Juli/nexora_proyectofinal/docs/CHANGELOG.md` con la convencion:

```markdown
### Fixed|Added|Changed|Security — YYYY-MM-DD
- **[security][A0X] descripcion breve del cambio.** Razon, archivos afectados,
  referencia a `docs/OWASP.md#a0x`.
```

**Ejemplo de entrada valida:**

```markdown
### Security — 2026-07-22
- **[security][A01] Implementada politica RLS `reservas_delete_own` para docente.** Restringe DELETE a reservas en estado pendiente/confirmada del propio usuario. Cierra gap documentado en `docs/OWASP.md#a012025---broken-access-control`. Archivos: `supabase/migrations/00000000000009_rls_policies.sql`, `docs/RBAC.md`.
```

**Auditoria periodica:** revisar el changelog cada sprint (quincenal) para validar que toda entrada `[security]` este reflejada en este documento. Si falta, abrir issue.

---

**Ultima actualizacion:** 2026-07-21 — Version inicial del documento.
**Mantenedores:** equipo ADSO 36 — julio 2026.
**Proxima revision programada:** 2026-08-21 (mensual) o ante cualquier incidente de seguridad.
