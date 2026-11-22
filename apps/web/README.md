# apps/web — Frontend NEXORA

Aplicación Next.js 14 con App Router, TypeScript estricto, Tailwind CSS, shadcn/ui y PWA instalable.

## Setup

```bash
# Variables de entorno
cp .env.example .env.local
# Edite con los valores que imprime `supabase start`.

# Dependencias (se ejecuta en la raíz del monorepo vía pnpm workspaces)
pnpm install
```

## Scripts

| Comando | Acción |
|---------|--------|
| `pnpm dev` | Servidor de desarrollo (puerto 3000). |
| `pnpm build` | Build de producción. |
| `pnpm start` | Sirve el build. |
| `pnpm lint` | ESLint (Next config). |
| `pnpm typecheck` | `tsc --noEmit`. |
| `pnpm test` | Vitest una vez. |
| `pnpm test:unit` | Solo `tests/unit`. |
| `pnpm test:watch` | Vitest en watch. |
| `pnpm test:e2e` | Playwright (requiere `supabase start` y `pnpm dev` activos). |
| `pnpm test:coverage` | Vitest + `@vitest/coverage-v8`. |

Para agregar componentes shadcn/ui, usar `pnpm dlx shadcn-ui@latest add <componente>` cuando corresponda a la versión configurada.

## Variables de entorno

Ver `.env.example`. **Nunca** commitear `.env.local`.

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_APP_NAME`

## Estructura

- `app/` — App Router. Route groups `(auth)` y `(dashboard)`.
- `components/ui/` — Primitivas shadcn/ui embebidas (Button, Input, Card, etc.).
- `components/layout/` — Sidebar y Header.
- `lib/supabase/` — Cliente navegador, servidor y middleware.
- `lib/validations/` — Esquemas Zod por módulo.
- `middleware.ts` — Guard de sesión global.

## Testing

- **Unit**: Vitest + jsdom. Threshold 70 % en `lib/validations/reservas.ts` y `inventario.ts` (RNF24).
- **E2E**: Playwright multi-browser (Chromium, Firefox, WebKit).

## Despliegue

Compatible con Vercel o build standalone Docker. Ver `docs/DEVELOPMENT.md`.
