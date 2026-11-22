# Skills y contexto de uso — NEXORA

> Guia para que cualquier agente (orquestador o sub-agent) sepa que skills cargar segun la tarea que tenga enfrente. El `.atl/skill-registry.md` lista TODAS las skills disponibles en este entorno; este archivo indica CUALES son utiles en NEXORA y para QUE.

## Inventario instalado en este entorno

Fuentes: `/home/travis/.agents/skills/`, `/home/travis/.config/opencode/skills/`, mas clones locales bajo `/tmp/` cuando aplique. **Total instalado a julio 2026:** ~55 skills.

---

## Skills CORE para NEXORA (cargar siempre que apliquen)

| Skill | Path | Cuando usarla |
|-------|------|---------------|
| `sdd-apply` | `~/.config/opencode/skills/sdd-apply/SKILL.md` | Implementacion de tareas SDD (cualquier feature). |
| `sdd-spec` | `~/.config/opencode/skills/sdd-spec/SKILL.md` | Escribir specs para features nuevas. |
| `sdd-design` | `~/.config/opencode/skills/sdd-design/SKILL.md` | Disenar arquitectura de un modulo. |
| `sdd-tasks` | `~/.config/opencode/skills/sdd-tasks/SKILL.md` | Romper un spec en tareas. |
| `sdd-verify` | `~/.config/opencode/skills/sdd-verify/SKILL.md` | Validar implementacion contra specs. |
| `sdd-archive` | `~/.config/opencode/skills/sdd-archive/SKILL.md` | Archivar cambio completado. |
| `sdd-init` | `~/.config/opencode/skills/sdd-init/SKILL.md` | Inicializar contexto SDD al arrancar. |
| `sdd-onboard` | `~/.config/opencode/skills/sdd-onboard/SKILL.md` | Guiar walkthrough completo de SDD. |
| `branch-pr` | `~/.config/opencode/skills/branch-pr/SKILL.md` | Crear PRs con issue-first checks. |
| `chained-pr` | `~/.config/opencode/skills/chained-pr/SKILL.md` | Split de PRs > 400 lineas. |
| `work-unit-commits` | `~/.config/opencode/skills/work-unit-commits/SKILL.md` | Plan de commits como unidades revisables. |
| `comment-writer` | `~/.config/opencode/skills/comment-writer/SKILL.md` | Comentarios de PR/review en espanol calido. |
| `issue-creation` | `~/.config/opencode/skills/issue-creation/SKILL.md` | Crear issues con check previo. |
| `cognitive-doc-design` | `~/.config/opencode/skills/cognitive-doc-design/SKILL.md` | Diseno de docs (README, RFCs). |
| `judgment-day` | `~/.config/opencode/skills/judgment-day/SKILL.md` | Dual review adversarial. |

---

## Skills de UI/UX (uso selectivo)

NEXORA es un sistema de gestion institucional. Las siguientes skills son utiles SOLO para mejorar la experiencia de uso (no para marketing). Cargar bajo demanda, no por defecto.

| Skill | Path | Cuando usarla |
|-------|------|---------------|
| `adapt` | `~/.agents/skills/adapt/SKILL.md` | RNF16: adaptacion responsive (movil/tablet/desktop). |
| `audit` | `~/.agents/skills/audit/SKILL.md` | Auditoria tecnica: accesibilidad, performance, theming, responsive, anti-patterns. |
| `critique` | `~/.agents/skills/critique/SKILL.md` | Review de UX con scoring cuantitativo. |
| `distill` | `~/.agents/skills/distill/SKILL.md` | Simplificar UI. |
| `impeccable` | `~/.agents/skills/impeccable/SKILL.md` | UI production-grade anti-generica. Llamar con `craft` para shape-then-build. |
| `layout` | `~/.agents/skills/layout/SKILL.md` | Mejorar layout, spacing, ritmo visual. |
| `polish` | `~/.agents/skills/polish/SKILL.md` | Final quality pass. |
| `quieter` | `~/.agents/skills/quieter/SKILL.md` | Tonos agresivos -> calmos. |
| `redesign-existing-projects` | `~/.agents/skills/redesign-existing-projects/SKILL.md` | Upgrade de webs/apps existentes a premium. |
| `typeset` | `~/.agents/skills/typeset/SKILL.md` | Tipografia intencional. |
| `ui-ux-pro-max` | `~/.agents/skills/ui-ux-pro-max/SKILL.md` | Indice masivo de estilos/paletas/guidelines. Solo si la otra skill no alcanza. |
| `frontend-design` | `~/.agents/skills/frontend-design/SKILL.md` | Frontend distintivo production-grade. |
| `design-taste-frontend` | `~/.agents/skills/design-taste-frontend/SKILL.md` | Senior UI/UX Engineer con metricas estrictas. |
| `delight` | `~/.agents/skills/delight/SKILL.md` | Agregar momentos de personalidad. |
| `emil-design-eng` | `~/.agents/skills/emil-design-eng/SKILL.md` | Filosofia de polish de Emil Kowalski. |
| `apple-design` | `~/.agents/skills/apple-design/SKILL.md` | Apple HIG para interfaces fluidas. |
| `improve-animations` | `~/.agents/skills/improve-animations/SKILL.md` | Audit + plan de motion. |
| `review-animations` | `~/.agents/skills/review-animations/SKILL.md` | Review de motion contra craft bar. |
| `animation-vocabulary` | `~/.agents/skills/animation-vocabulary/SKILL.md` | Nombres tecnicos para motion. |
| `find-animation-opportunities` | `~/.agents/skills/find-animation-opportunities/SKILL.md` | Detectar donde falta motion. |
| `gpt-taste` | `~/.agents/skills/gpt-taste/SKILL.md` | UX/UI + GSAP motion engineer. |
| `high-end-visual-design` | `~/.agents/skills/high-end-visual-design/SKILL.md` | Diseno high-end agency. |
| `stitch-design-taste` | `~/.agents/skills/stitch-design-taste/SKILL.md` | Google Stitch DESIGN.md files. |
| `industrial-brutalist-ui` | `~/.agents/skills/industrial-brutalist-ui/SKILL.md` | Swiss + military terminal. |
| `minimalist-ui` | `~/.agents/skills/minimalist-ui/SKILL.md` | Editorial clean. |
| `bolder` | `~/.agents/skills/bolder/SKILL.md` | Amplificar disenos seguros. |
| `colorize` | `~/.agents/skills/colorize/SKILL.md` | Agregar color estrategico. |
| `clarify` | `~/.agents/skills/clarify/SKILL.md` | UX copy en interfaces. |
| `animate` | `~/.agents/skills/animate/SKILL.md` | Anadir animaciones con proposito. |

---

## Skills de ingenieria y calidad

| Skill | Path | Cuando usarla |
|-------|------|---------------|
| `brainstorming` | `~/.agents/skills/brainstorming/SKILL.md` | Antes de cualquier trabajo creativo (NEXORA RF nuevos). |
| `shape` | `~/.agents/skills/shape/SKILL.md` | Plan UX/UI antes de codear. |
| `subagent-driven-development` | `~/.agents/skills/subagent-driven-development/SKILL.md` | Ejecutar planes de implementacion con tareas independientes. |
| `requesting-code-review` | `~/.agents/skills/requesting-code-review/SKILL.md` | Antes de mergear. |
| `code-reviewer` | `~/.agents/skills/code-reviewer/SKILL.md` | Review local o PR remoto. |
| `codebase-audit-pre-push` | `~/.agents/skills/codebase-audit-pre-push/SKILL.md` | Audit profundo antes de push. |
| `bug-hunter` | `~/.agents/skills/bug-hunter/SKILL.md` | Trazar y fixear bugs. |
| `verification-loop` | `~/.agents/skills/verification-loop/SKILL.md` | Sistema de verificacion end-to-end. |
| `performance-optimizer` | `~/.agents/skills/performance-optimizer/SKILL.md` | Diagnostico y fix de performance. |
| `optimize` | `~/.agents/skills/optimize/SKILL.md` | UI performance (load, render, anim, bundle). |
| `audit` | `~/.agents/skills/audit/SKILL.md` | Tambien cubre UI performance. |
| `multi-reviewer-patterns` | `~/.agents/skills/multi-reviewer-patterns/SKILL.md` | Coordinar multi-reviewer paralelo. |
| `technical-change-tracker` | `~/.agents/skills/technical-change-tracker/SKILL.md` | Track de cambios con state machine. |
| `go-testing` | `~/.config/opencode/skills/go-testing/SKILL.md` | Solo si NEXORA migra a Go (no aplica). |
| `mcp-builder` | `~/.agents/skills/mcp-builder/SKILL.md` | Construir MCPs propios (ej. MCP custom de NEXORA). |
| `skill-creator` | `~/.config/opencode/skills/skill-creator/SKILL.md` | Crear nuevas skills. |
| `skill-check` | `~/.agents/skills/skill-check/SKILL.md` | Validar skills contra spec. |
| `skill-improver` | `~/.config/opencode/skills/skill-improver/SKILL.md` | Auditar y upgrade de skills. |
| `caveman` | `~/.agents/skills/caveman/SKILL.md` | Comunicacion ultra-comprimida (~75% menos tokens). |
| `compacto` | `~/.claude/skills/compacto/SKILL.md` | Resumen 5-7 puntos de conversacion activa. |
| `compacto` | `~/.claude/skills/compacto/SKILL.md` | Resumen compacto de conversacion. |
| `api-endpoint-builder` | `~/.agents/skills/api-endpoint-builder/SKILL.md` | Solo si se exponen APIs REST en NEXORA (RNF27). |
| `python-pptx-generator` | `~/.agents/skills/python-pptx-generator/SKILL.md` | Generar PPTs (no aplica a NEXORA directo). |
| `jq` | `~/.agents/skills/jq/SKILL.md` | jq para JSON pipelines. |
| `tmux` | `~/.agents/skills/tmux/SKILL.md` | tmux session/window/pane. |
| `sequential-thinking` | `~/.agents/skills/sequential-thinking/SKILL.md` | Razonamiento step-by-step con branching. |
| `global-chat-agent-discovery` | `~/.agents/skills/global-chat-agent-discovery/SKILL.md` | Buscar MCPs/agentes en 18K+ registries. |
| `excalidraw-diagram` | `~/.agents/skills/excalidraw-diagram/SKILL.md` | Diagramas Excalidraw JSON. |
| `full-output-enforcement` | `~/.agents/skills/full-output-enforcement/SKILL.md` | Output completo sin truncacion. |
| `find-skills` | `~/.agents/skills/find-skills/SKILL.md` | Descubrir/instalar skills nuevas. |
| `rayden-code` | `~/.agents/skills/rayden-code/SKILL.md` | React con Rayden UI (no aplica a NEXORA). |

---

## Skills que NO aplican a NEXORA (excluir)

- `rayden-code` — usa Rayden UI, no shadcn.
- `python-pptx-generator` — generar PPTs no es parte del alcance.
- `go-testing` — stack es Node/Deno, no Go.
- `industrial-brutalist-ui` — estetica agresiva, no alineada a gestion institucional seria.

---

## Convencion de carga

El orquestador debe:

1. Leer este archivo al inicio de cada tarea.
2. Pasar al sub-agent SOLO las rutas `SKILL.md` que correspondan al contexto (no inyectar summaries).
3. Documentar en `skill_resolution` (paths-injected | fallback-* | none) que skills se pasaron.
4. Si una skill listada aca esta duplicada en el sistema (caso `emil-design-eng`), usar la de ruta oficial `~/.agents/skills/<nombre>/SKILL.md` y NO la copia en `/tmp/`.

---

## Herramientas externas (no son skills pero requieren setup)

### Firecrawl (scraping web)

**Estado:** CLI global instalada + 32 skills (10 core, 6 build, 16 workflow) instaladas via `npx -y firecrawl-cli@1.19.27 init -y --agent opencode` el 2026-07-21. Auth via `FIRECRAWL_API_KEY` en `.env`.

**Comandos CLI globales disponibles:**
- `firecrawl scrape <url>` — extraccion single-page (markdown/HTML/links/images/screenshot/etc.).
- `firecrawl search "<query>"` — busqueda web con scrape opcional de resultados.
- `firecrawl crawl <url>` — crawling recursivo multi-pagina con control de profundidad/limites.
- `firecrawl map <url>` — descubrir todas las URLs de un sitio (sitemap generation).
- `firecrawl agent "<prompt>"` — agente autonomo de extraccion estructurada (2-5 min, cobra creditos).
- `firecrawl interact "<prompt>"` — browser sessions en vivo (Playwright sandbox).
- `firecrawl monitor create` — change detection periodico con webhooks/email.
- `firecrawl login / logout / view-config / config / credit-usage`.
- `firecrawl setup skills / workflows / mcp / defaults` — re-setup.

**SDK instalable via pnpm para integracion en codigo NEXORA:**
```bash
pnpm add @mendable/firecrawl-js
```

**Skills de opencode disponibles (paths en `.atl/skill-registry.md`):**
- Core (10): `firecrawl`, `firecrawl-scrape`, `firecrawl-search`, `firecrawl-crawl`, `firecrawl-map`, `firecrawl-agent`, `firecrawl-interact`, `firecrawl-monitor`, `firecrawl-parse`, `firecrawl-download`.
- Build (6): `firecrawl-build`, `firecrawl-build-scrape`, `firecrawl-build-search`, `firecrawl-build-interact`, `firecrawl-build-onboarding`, `firecrawl-workflows`.
- Workflow (16): `firecrawl-deep-research`, `firecrawl-research-index`, `firecrawl-research-papers`, `firecrawl-company-directories`, `firecrawl-competitive-intel`, `firecrawl-market-research`, `firecrawl-lead-gen`, `firecrawl-lead-research`, `firecrawl-knowledge-base`, `firecrawl-knowledge-ingest`, `firecrawl-qa`, `firecrawl-seo-audit`, `firecrawl-dashboard-reporting`, `firecrawl-demo-walkthrough`, `firecrawl-shop`, `firecrawl-website-design-clone`.

**Casos de uso en NEXORA (alcance futuro, fuera del MVP):**
- Importar catalogos de espacios/inventario desde otra web institucional.
- Scraping de documentos publicos para inventariar.
- Research de mercado para nuevas features.
- Monitoreo de cambios en paginas externas (ej. reglamentos academicos).
- Auditoria SEO del sitio institucional.

**Configuracion MCP:** `firecrawl setup mcp` para tener Firecrawl como MCP server en opencode (no instalado por defecto, ejecutar manualmente si se necesita).

**Documentado en:** `REGLAS_IMPORTANTES.md` (regla 5.3 gestion de secretos), `.env.example`, `.env`, este archivo.

---

## Ultima actualizacion

2026-07-21 — actualizacion con emilkowalski skills 5 nuevas (apple-design, improve-animations, review-animations, animation-vocabulary, find-animation-opportunities) y documentacion de Firecrawl.