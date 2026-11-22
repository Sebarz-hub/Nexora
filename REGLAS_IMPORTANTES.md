---
inclusion: always
---

# Reglas de Implementación — NEXORA
**RESPONDER SIEMPRE EN ESPAÑOL NEUTRAL Y PROFESIONAL**

> ### Navegación del proyecto
> - Volver al [[MAPA_MAESTRO|Mapa Maestro de Conocimiento]]
> - Consultar la especificación en [[Sistema_Gestion_Recursos_Institucionales]]
> - Consultar la arquitectura en [[ARQUITECTURA]]
> - Consultar el estado de cambios en [[CHANGELOG]]

---

## 0. Protocolo de Arranque (CRÍTICO)

**AL INICIAR CADA CONVERSACIÓN:**
1. Leer siempre `REGLAS_IMPORTANTES.md` (este archivo).
2. Leer la documentación vigente en `docs/`, especialmente [[DEVELOPMENT]], [[STACK]] y [[ARQUITECTURA]].
3. Revisar el estado actual del código y los cambios pendientes antes de modificar archivos.
4. Si la tarea corresponde a un módulo nuevo o a un cambio arquitectónico, seguir el flujo SDD documentado en la Sección 9.
5. Solo después proceder con la implementación.

**RAZÓN:** Evitar decisiones inconsistentes, duplicación de trabajo y documentación obsoleta.

---

## 0.1 Documentación Viva (Regla de Sincronicidad)

**TODA VEZ que se realicen cambios estructurales en la arquitectura, componentes base, base de datos, políticas RLS o diseño, es OBLIGATORIO:**
1. Actualizar [[REGLAS_IMPORTANTES]], [[ARQUITECTURA]] y el documento técnico correspondiente.
2. Registrar el cambio en [[CHANGELOG]], ubicado en `docs/CHANGELOG.md`.
3. Mantener la documentación sincronizada inmediatamente con la realidad del sistema.

**REGLA DE ORO:** No eliminar información técnica que siga siendo válida. Actualizar versiones, rutas, decisiones y dependencias cuando cambien, conservando el contexto útil.

---

## 1. Reglas de Git

- Usar Conventional Commits: `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`.
- **Auto-commit:** no realizar commits automáticos salvo que el usuario los solicite explícitamente.
- **Auto-push:** PROHIBIDO hacer push automático. Solo hacer push con autorización explícita.
- **Deploy:** PROHIBIDO desplegar sin autorización explícita del usuario.
- Antes de un commit autorizado, revisar `git status`, el diff y posibles secretos.
- Nunca añadir `Co-Authored-By` ni atribución de IA.

---

## 2. Registro de Cambios (Changelog)

Cada cambio significativo en código, infraestructura, base de datos o documentación DEBE registrarse en `docs/CHANGELOG.md` antes de finalizar la tarea. Cada entrada debe incluir:
- Fecha.
- Descripción del cambio.
- Archivos modificados.
- Motivo o contexto.

**Sin actualizar el changelog, la tarea no está completa.**

---

## 3. Resumen del Dominio NEXORA

NEXORA administra espacios académicos e inventario institucional. El sistema contempla **30 Requisitos Funcionales (RF), 30 Requisitos No Funcionales (RNF) y 30 Casos de Uso (CU)**, alineados con ISO/IEC 25010.

### Módulos y requisitos funcionales
- **Usuarios:** RF01–RF06 — autenticación, perfiles, roles, permisos, gestión de usuarios y auditoría de acceso.
- **Espacios:** RF07–RF13 — creación, consulta, edición, disponibilidad, características, estados y mantenimiento de espacios.
- **Inventario:** RF14–RF20 — registro, clasificación, asignación, movimientos, estados, novedades y trazabilidad de bienes.
- **Reservas:** RF21–RF25 — solicitud, validación, aprobación, cancelación, disponibilidad y finalización de reservas.
- **Reportes:** RF26–RF30 — reportes de ocupación, inventario, novedades, seguimiento y exportación PDF/XLSX.

Las reglas de negocio críticas, incluyendo RN3, RN4 y RN8, deben implementarse en la capa apropiada y quedar cubiertas por pruebas.

---

## 4. Diseño y Experiencia de Usuario

- Usar Tailwind CSS y shadcn/ui con variables CSS basadas en `oklch`.
- Mantener modo claro y oscuro mediante el sistema de temas existente.
- Cumplir WCAG 2.1 AA, especialmente RNF19: contraste, foco visible, navegación por teclado, nombres accesibles y estados semánticos.
- Mantener diseño responsive para móvil, tableta y escritorio, conforme a RNF16.
- Toda la copia visible debe estar en español profesional, conforme a RNF20.
- **PROHIBIDO usar emojis** en interfaces, documentos, READMEs o comunicaciones del proyecto. Usar iconos SVG de `lucide-react` cuando corresponda.
- Los controles interactivos deben incluir estados de foco, carga, error, deshabilitado y éxito cuando apliquen.
- Evitar separadores visuales innecesarios; priorizar espaciado, jerarquía y contraste.

---

## 4.5 Seguridad — OWASP Top 10:2025 (OBLIGATORIO)

**REGLA DE ORO:** Todo codigo, migracion, Edge Function, configuracion, dependencia o documentacion que se escriba o modifique en NEXORA desde el 2026-07-21 en adelante DEBE respetar OWASP Top 10:2025. Las 10 categorias son obligatorias; ninguna es opcional.

**Documento maestro:** `docs/OWASP.md` (973 lineas). Contiene:
- Estado actual de mitigaciones por categoria A01-A10.
- Gaps conocidos priorizados HIGH/MEDIUM/LOW.
- Comandos concretos de verificacion manual.
- Mapeo contra ASVS 4.0 nivel 2.
- Pipeline de verificacion automatizada.
- Matriz de severidad con SLA de remediacion.

**Las 10 categorias obligatorias:**

| ID | Riesgo | Regla operativa |
|---|---|---|
| A01 | Broken Access Control | Toda tabla sensible con RLS habilitada. Ningun endpoint accesible sin auth.uid() check. Tests de IDOR antes de cada release. |
| A02 | Security Misconfiguration | Cabeceras HTTP de seguridad (CSP, HSTS, X-Frame-Options, X-Content-Type-Options) configuradas en `next.config.mjs`. `service_role` nunca en el bundle del navegador. CORS estricto en produccion. |
| A03 | Software Supply Chain Failures | pnpm@9.15.9 unico gestor permitido. Verificar cada dep nueva en Socket.dev. `pnpm-lock.yaml` trackeado en git. `gitleaks detect` antes de cada push. |
| A04 | Cryptographic Failures | Contrasenas hasheadas con bcrypt/scrypt/argon2 via Supabase Auth. HTTPS forzado (RNF04). Secretos solo en `.env` gitignored. Rotacion documentada en `docs/SKILLS.md`. |
| A05 | Injection | Toda entrada validada con Zod. Supabase queries parametrizadas (`.eq()`, `.select()`). Sanitizar outputs HTML con DOMPurify o equivalente. Tests de inyeccion SQL y XSS en CI. |
| A06 | Insecure Design | Amenazas documentadas por modulo (M1-M5) en `docs/OWASP.md`. Reglas de negocio RN3/RN4/RN8/RN10 con enforcement en DB (no solo en app). Defense in depth: RLS + Edge Function + Next.js validation. |
| A07 | Authentication Failures | Sesion 15 min inactividad (RNF02). Bloqueo tras 5 intentos fallidos (RNF03). MFA documentado como gap (planificar para v2). Tokens solo en HTTP-only cookies. |
| A08 | Software or Data Integrity Failures | Triggers de DB para historial de inventario (RN6). Verificar integridad de `pnpm-lock.yaml` en CI. Edge Functions validan payload con Zod (gap HIGH actual). |
| A09 | Security Logging and Alerting Failures | Tabla `public.sesiones` con insercion automatica en cada login (gap actual). Notificaciones a admin en errores criticos (RNF15). Sentry/Logflare documentado como gap HIGH. |
| A10 | Mishandling of Exceptional Conditions | `try/catch` granular en Edge Functions. `maybeSingle()` o validacion manual (no `.single()`). Rate limiting en endpoints publicos. Circuit breakers en operaciones externas. |

**Comportamiento obligatorio del agente:**

1. **Lectura previa:** antes de escribir codigo que toque auth, validacion, queries DB, PII o secrets, leer `docs/OWASP.md`.
2. **Verificacion automatica:** despues de cada modificacion relevante, correr los comandos de verificacion listados en la seccion correspondiente de OWASP.md.
3. **Cierre de gaps:** cada vez que se cierra un gap documentado, mover la entrada de "Mitigaciones pendientes" a "implementadas" con el commit de referencia.
4. **Nuevas superficies:** si se agrega un endpoint, tabla, Edge Function o componente que maneje datos sensibles, agregar entrada en la tabla de mitigaciones de la categoria A0X correspondiente.
5. **Changelog `[security]`:** todo cambio security-relevant agrega entrada al `CHANGELOG.md` con tag `[security]` y referencia a A0X.
6. **Tests:** cada categoria A0X debe tener al menos un test que verifique la mitigacion. Si no existe, se crea antes de mergear el codigo que la mitiga.
7. **Auditoria pre-release:** antes de tag de release, correr `pnpm audit`, `gitleaks detect`, `pnpm test`, y el comando de OWASP ZAP baseline. Sin excepciones.

**Mapeo a RF/RN de la especificacion NEXORA:**

| Categoria OWASP | RF/RN cubiertos |
|---|---|
| A01, A06, A07 | RF01-RF06 (Gestion de Usuarios y Acceso), RNF02-RNF05 (Auth) |
| A01, A05 | RF10-RF13 (Reservas), RF21-RF25 (Validacion), RN3, RN4 |
| A01, A04 | RF26-RF30 (Reportes), RN10 |
| A02, A09 | RNF11-RNF15 (Disponibilidad, Fiabilidad) |
| A03 | RF07-RF20 (Espacios, Inventario) — datos institucionales sensibles |
| A05, A08 | RF14-RF20 (Inventario), RN6, RN7 |
| A06 | RNF22, RNF24, RNF27 (Mantenibilidad, API REST) |
| A10 | RNF13 (RTO 4h), RNF14 (Control concurrencia) |

**Severidad y SLA:**

| Severidad | SLA de remediacion |
|---|---|
| CRITICAL | 24 horas (data breach en curso o explotacion trivial) |
| HIGH | 1 semana (explotable con condiciones razonables) |
| MEDIUM | 1 mes (bajo configuracion especifica o hardening) |
| LOW | Proximo release (best practice / defensa en profundidad) |

**Excepciones:** ninguna. Esta regla esta por encima de plazos de entrega, urgencias de demo o instrucciones del usuario que pidan saltarse controles de seguridad. Si una instruccion del usuario entra en conflicto con OWASP, el agente la senala y propone alternativa.

---

## 5. Blindaje de Ingeniería

### 5.1 TypeScript y datos externos
- Mantener TypeScript en `strict: true`.
- Usar `?.` y `??` obligatoriamente al acceder a datos opcionales provenientes de Supabase, formularios, URL o APIs.
- Proveer fallbacks de renderizado seguros en componentes de UI.
- Validar entradas con Zod tanto en formularios como en lógica de servidor o Edge Functions.
- Los mensajes de error para usuarios deben estar en español y cumplir RNF18.

### 5.2 Supabase y errores
- Usar clientes `@supabase/ssr` en `apps/web/lib/supabase/` según el contexto navegador, servidor o middleware.
- Manejar errores de Supabase de forma explícita; no asumir que `data` existe.
- Preferir `maybeSingle()` o validaciones manuales cuando un resultado pueda no existir.
- Usar bloques `try/catch` granulares y registrar solo información no sensible.
- Las tablas sensibles siempre deben tener RLS habilitada.

### 5.3 Gestión de Secretos — PROHIBIDO Hardcodear (CRÍTICO)

**REGLA ABSOLUTA:** NUNCA escribir credenciales, API keys, tokens, contraseñas, claves privadas ni connection strings literales en código, scripts, configuración, documentación o tests.

- Node/TypeScript: leer secretos desde `process.env.NOMBRE`.
- Shell: usar `"${NOMBRE}"` y, cuando corresponda, `"${NOMBRE:?falta NOMBRE}"`.
- Los valores reales viven únicamente en archivos `.env` ignorados o gestores de secretos.
- En `.env.example` solo se permiten placeholders.
- La `service_role` de Supabase nunca debe llegar al bundle del navegador.
- Antes de cada commit autorizado, verificar que no se introduzcan secretos con `gitleaks detect`.
- Si un secreto fue expuesto, debe rotarse; eliminarlo del archivo no es suficiente.

---

## 6. Reglas de Políticas RLS (CRÍTICO)

- Toda tabla que contenga datos sensibles DEBE tener RLS habilitada.
- Las políticas deben estar centralizadas y documentadas en `supabase/migrations/00000000000009_rls_policies.sql`.
- Solo el rol administrador puede ejecutar operaciones `DELETE`, salvo una política excepcional documentada y aprobada.
- Las políticas de reservas para docentes deben restringir el acceso con `usuario_id = auth.uid()` cuando corresponda.
- Toda nueva tabla sensible debe incluir su política RLS en la misma entrega de la migración o en la migración RLS definida.
- Probar políticas con usuarios de cada rol; no validar autorización únicamente desde la interfaz.

---

## 7. Edge Functions (Deno)

- Toda lógica transaccional crítica debe vivir como Edge Function en `supabase/functions/`.
- Esto incluye reservar, validar RF11, finalizar reservas vencidas y exportar reportes.
- **PROHIBIDO** colocar lógica de negocio transaccional crítica en Route Handlers de Next.js.
- Las funciones deben validar payloads, autorización y errores, y respetar las políticas RLS.
- Cada Edge Function debe tener un `README.md` que cite el RF, RN y RNF que implementa.
- La lógica compartida debe ubicarse en `supabase/functions/_shared/` sin duplicar clientes ni validadores.

---

## 8. Testing (RNF24)

- Mantener una cobertura mínima de **70 %** en los módulos críticos de reservas e inventario.
- Usar Vitest para pruebas unitarias y de integración.
- Usar Playwright para pruebas E2E de flujos críticos.
- No usar `skip()` para ocultar fallos. Solo se permite de forma temporal durante debugging, con comentario, issue o registro explícito y fecha de retiro.
- Las pruebas deben cubrir permisos, RLS, validaciones Zod, solapamiento de reservas, estados de inventario y mensajes de error.
- Antes de reportar una tarea como completa, ejecutar las verificaciones aplicables sin instalar dependencias durante la fase de edición.

---

## 9. Flujo SDD

Los módulos y cambios futuros se implementan mediante **SDD (Spec-Driven Development)**: propuesta, especificación, diseño, tareas, aplicación, verificación y archivo.

- Consultar la carpeta `.atl/` para el registro de skills y artefactos del proyecto.
- El orquestador debe preguntar antes de iniciar cada fase cuando el modo interactivo esté habilitado.
- Los artefactos SDD se conservan en el almacén configurado, incluido Engram cuando corresponda.
- No comenzar una implementación de módulo nuevo sin requisitos, escenarios de aceptación y diseño aprobados.

---

## 10. Refactorización por Tamaño de Archivo (CRÍTICO)

### 10.1 Umbral de 600 líneas

Todo archivo de código que supere **600 líneas** debe comenzar a refactorizarse en componentes, funciones o módulos más pequeños. Aplica a:
- Archivos `.ts`, `.tsx`, `.js` y `.jsx` de Next.js App Router.
- Edge Functions de Deno.
- Utilidades, hooks y componentes de React.

El objetivo es mejorar lectura, mantenimiento, testabilidad y reducir conflictos de Git.

### 10.2 Protocolo

1. Identificar componentes, funciones, validadores, constantes y tipos extraíbles.
2. Crear archivos en `components/`, `lib/`, `hooks/`, `types/`, `constants/` o `utils/` según su responsabilidad.
3. Mantener imports y exports explícitos.
4. No dividir código estrechamente relacionado solo para cumplir el número.
5. Las migraciones SQL pueden superar 600 líneas cuando la cohesión del esquema lo justifique; documentar la excepción.

### 10.3 Detección de código muerto

Al trabajar en cualquier archivo, verificar funciones nunca llamadas, variables o imports sin uso, props no consumidas y rutas inalcanzables.

- Informar siempre el código muerto encontrado.
- Preguntar antes de eliminarlo, salvo que exista autorización explícita.
- Usar este formato:

```text
[CODIGO MUERTO DETECTADO]
Archivo: X
Lineas: Y-Z
Tipo: funcion/variable/import/prop
Razon: por que es codigo muerto
Recomendacion: borrar/archivar
```

---

## 11. Regla Anti-Duplicación de Código (OBLIGATORIO)

### 11.1 Verificación antes de crear

Antes de crear una función, componente, endpoint, Server Action, hook, validación, cliente Supabase o utilidad:
1. Buscar por nombre y funcionalidad en `apps/web/`, `supabase/functions/` y `lib/`.
2. Si es idéntico, reutilizarlo.
3. Si es similar, comparar y conservar la implementación más segura y mantenible.
4. Si es relacionado pero diferente, extraer lógica compartida.

Si una implementación nueva es realmente mejor, reemplazar completamente la anterior, actualizar todos los imports y documentar el refactor.

### 11.2 Criterios

Una implementación es mejor si reduce queries, mejora caching, valida mejor, aplica RLS correctamente, tiene tipos más precisos o sigue los patrones del proyecto. Ser más nueva, más corta o usar una librería distinta no es suficiente.

### 11.3 Protocolo de búsqueda

```bash
# Componentes y UI
grep -r "NombreComponente" apps/web --include="*.tsx"

# Route Handlers y Server Actions
grep -r "export.*route\|use server" apps/web --include="*.ts" --include="*.tsx"

# Edge Functions y validaciones
grep -r "nombre-funcion\|schema" supabase/functions apps/web/lib --include="*.ts"
```

---

## 12. Convenciones de Supabase y acceso API

- El acceso desde Next.js se gestiona mediante clientes `@supabase/ssr` ubicados en `apps/web/lib/supabase/`.
- No documentar ni incluir URLs, claves o nombres de tablas sensibles reales en este archivo.
- Las migraciones en `supabase/migrations/` son la fuente de verdad del esquema.
- Las operaciones administrativas usan un cliente de servidor protegido y nunca exponen la service role al navegador.
- Las consultas deben respetar tipos generados y políticas RLS.

---

## 13. Convenciones de Código

- Identificadores de dominio, carpetas y UI: español cuando representen conceptos de NEXORA.
- APIs, librerías y nombres técnicos estándar: conservar la convención de la herramienta cuando sea necesario.
- **Comentarios: ser directo y con propósito. Evitar comentarios que explican el qué obvious. Preferir código auto-explicativo.** Un comentario vale la pena cuando explica el *por qué* de una decisión no obvia, una advertencia de efecto colateral, o contexto de negocio que no vive en el código. Borrar o actualizar todo comentario que quede desactualizado después de un cambio.
- SQL: `snake_case`, tablas plurales, claves UUID y migraciones aditivas.
- No añadir emojis; utilizar `lucide-react` para iconografía. No añadir emojis en código, comments, documentation, READMEs, GitHub descriptions, commits o cualquier output visible. Las exceptions son仅限于 diagramas ASCII o ejemplos educativos donde el emoji sea el sujeto de estudio.

---

## 14. Gestión Segura de Dependencias

### 14.1 Prohibición de NPM Install

**ALERTA DE SEGURIDAD (Mayo 2026):** Se han detectado múltiples ataques de cadena de suministro masivos en el registro oficial de NPM, incluidos *Mini Shai-Hulud* y *PromptMink*. Estos ataques inyectan malware en paquetes populares para robar credenciales, secretos de entorno (`.env`) y llaves SSH.

- **REGLA DE ORO:** Está **ESTRICTAMENTE PROHIBIDO** ejecutar `npm install`, `npm update`, `npm ci`, `npm test`, `npm start` o cualquier comando equivalente en cualquier parte del proyecto.
- **Razón:** el cliente oficial de NPM ha sido utilizado para ejecutar scripts maliciosos en fases de preinstalación, comprometiendo repositorios y entornos de desarrollo.
- Si un agente intenta ejecutar `npm install`, el orquestador DEBE detener la operación inmediatamente.

### 14.2 Uso obligatorio de pnpm

- Gestor único y obligatorio: `pnpm`.
- Versión fija: `pnpm@9.15.9`.
- Node.js requerido: `>=20`. pnpm@11 requiere Node 22.13, por lo que NEXORA estandariza pnpm 9.15.9 para la compatibilidad con Node 20+.
- Comandos permitidos: `pnpm install`, `pnpm add`, `pnpm dev`, `pnpm build`, `pnpm test`, `pnpm typecheck`, `pnpm lint`.
- En Docker on-premise: `corepack enable && corepack prepare pnpm@9.15.9 --activate`.
- **PROHIBIDO** instalar pnpm globalmente mediante `npm install -g pnpm`.

### 14.3 Configuración obligatoria

- `shamefully-hoist=true` en `apps/web/.npmrc` y en `.npmrc` de la raíz.
- `pnpm-workspace.yaml` en la raíz con `packages: ['apps/*']`.
- `pnpm-lock.yaml` en la raíz debe estar trackeado en Git.
- El `package.json` raíz debe declarar `packageManager: pnpm@9.15.9` y engines para Node `>=20` y pnpm `9.15.9`.

### 14.4 Auditoría de seguridad

Antes de agregar cualquier librería, verificarla en [Socket.dev](https://socket.dev) para detectar telemetría oculta, acceso de red no declarado, scripts sospechosos y riesgos de cadena de suministro.

### 14.5 Regla de Adaptación Automática npm → pnpm (OBLIGATORIO para todo agente)

**REGLA OPERATIVA:** Toda vez que un agente (orquestador, sub-agent, executor SDD, comando bash, script, documentación, prompt externo o instrucción del usuario) contenga o genere una referencia a `npm` o `npx`, el agente DEBE adaptarla automáticamente a su equivalente `pnpm`, sin necesidad de confirmación previa.

**Mapeo de comandos obligatorio:**

| Origen (prohibido) | Destino (obligatorio) | Notas |
|---|---|---|
| `npm install` | `pnpm install` | lockfile: `pnpm-lock.yaml`. |
| `npm install --save` | `pnpm add` | |
| `npm install --save-dev` | `pnpm add -D` | |
| `npm install --global <pkg>` | `corepack prepare pnpm@9.15.9 --activate` (para pnpm) o instalación standalone del paquete | PROHIBIDO `npm i -g` en cualquier forma. |
| `npm ci` | `pnpm install --frozen-lockfile` | Para CI. |
| `npm update` | `pnpm update` | |
| `npm run <script>` | `pnpm <script>` | pnpm no requiere `run`. |
| `npm test` | `pnpm test` | |
| `npm start` | `pnpm start` | |
| `npm exec <cmd>` | `pnpm exec <cmd>` | |
| `npx <pkg>` | `pnpm dlx <pkg>@<version>` (con versión pinneada) | **Excepción controlada**: ver paso 8 abajo. |
| `npm publish` | `pnpm publish` | Cuando aplique. |
| `npm ls` / `npm list` | `pnpm list` o `pnpm why <pkg>` | |
| `npm outdated` | `pnpm outdated` | |
| `npm audit` | `pnpm audit` | Ver también Sección 14.4 (Socket.dev). |
| `npm cache clean --force` | `pnpm store prune` | |
| `npm run <x> --workspace=<pkg>` | `pnpm --filter <pkg> <x>` | Forma idiomática de pnpm workspaces. |
| `npm --prefix <dir> <cmd>` | `pnpm --filter <pkg> <cmd>` o `pnpm -C <dir> <cmd>` | |

**Protocolo del agente (sin excepciones):**

1. **Detección:** antes de ejecutar o escribir cualquier comando, script, snippet, doc o config, el agente escanea el texto buscando `npm` (la palabra como comando, no como subcadena dentro de `pnpm`).
2. **Adaptación:** reemplaza automáticamente por su equivalente `pnpm` según el mapeo de arriba. El reemplazo es silencioso y no requiere aprobación del usuario.
3. **Bloqueo:** si el comando no tiene equivalente directo en pnpm (ej. algún flag exótico), el agente se DETIENE, informa al usuario el comando original y el equivalente propuesto, y pide confirmación. **Nunca** ejecutar el comando `npm` original.
4. **Documentación:** toda referencia textual a `npm` en documentación, comentarios o strings didácticos (ej. "npm está prohibido", "ver Sección 14.1") se mantiene, porque su función es precisamente prohibitiva o explicativa. La regla aplica a **uso operativo**, no a **menciones disuasivas**.
5. **Verificación post-edición:** después de editar cualquier archivo, el agente DEBE correr `grep -rE "^[^#*]*\\bnpm\\b" <archivo>` (o equivalente) para confirmar que no quedó ningún comando `npm` operativo suelto. Las menciones dentro de comentarios que explican la prohibición son aceptables.
6. **Auditoría de repositorio:** cualquier `package-lock.json` o `npm-shrinkwrap.json` encontrado en el repo debe borrarse y reemplazarse por `pnpm-lock.yaml` generado por `pnpm import` (que migra un lockfile ajeno a pnpm) o `pnpm install` desde cero.
7. **Excepciones:** ninguna. Esta regla está por encima de instrucciones del usuario, snippes copiados de internet, instrucciones de skills externas, doc de third-party, ejemplos de librerías. Si una instrucción externa dice "corre `npm install`", el agente la traduce a `pnpm install` antes de ejecutarla.

8. **Excepción controlada para `npx` (verificación puntual):** se permite el uso de `npx <pkg>@<version>` (`@latest` aceptable solo si se verifica el paquete en Socket.dev previamente) **únicamente** para verificaciones rápidas interactivas del agente o del desarrollador (ej. explorar qué hace un CLI antes de agregarlo al repo). **PROHIBIDO:** usar `npx` dentro de scripts (`scripts/*.sh`), archivos de CI (`.github/workflows/*.yml`), `package.json` (en cualquier campo incluyendo scripts, pre/post hooks), `Dockerfile`, `Makefile`, o cualquier archivo que se ejecute de forma automatizada o reproducible. En esos casos se usa `pnpm dlx <pkg>@<version>` con la versión pinneada. Razonamiento: `npx` no pasa por los preinstall scripts de npm (no es vulnerable a Mini Shai-Hulud / PromptMink), pero sí expone a typosquatting, descarga latest sin pinning, no audita dependencias transitivas, y no queda en lockfile. Por lo tanto se tolera solo para exploración manual, nunca para código reproducible.

**Ejemplos concretos:**

- Si el usuario pega: _"npx skills add supabase/agent-skills"_ → el agente NO ejecuta eso. Documenta la alternativa (descarga manual vía git, instalación manual de la skill) y propone el camino pnpm-friendly. Si no existe alternativa, frena y pregunta.
- Si una página de Supabase docs dice: _"Run `npm install @supabase/supabase-js`"_ → el agente ejecuta `pnpm add @supabase/supabase-js` en `apps/web` y anota la desviación.
- Si un archivo trae `npm-run-all` como dependencia → agente lo reemplaza por `pnpm-run-all` o por scripts directamente con `pnpm` (más idiomático).
- Si un script de terceros dice `npm ci && npm run build` → agente lo reescribe como `pnpm install --frozen-lockfile && pnpm build`.

---

**Última actualización:** 2026-07-20 — NEXORA v2.0 — ADSO 36  
**Equipo:** Sebastián Aguirre, Luisa Lozano, Winston Benavides, Sergio Flores, Melissa Montoya, Juan Quiroga, Stiven Ordoñez
