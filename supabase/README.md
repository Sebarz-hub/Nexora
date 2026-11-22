# Supabase — NEXORA

Configuración local de Supabase para el proyecto NEXORA (Postgres 15 + Auth + Storage + Edge Functions).

## Arrancar local

```bash
supabase start
# Imprime URL + claves. Cópialas en apps/web/.env.local:
#   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
#   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

## Aplicar migraciones + seed

```bash
supabase db reset      # borra y recrea todo
supabase db seed       # carga datos mínimos (seed.sql)
```

## Desplegar Edge Functions

```bash
supabase functions deploy validar-reserva
supabase functions deploy finalizar-reservas-vencidas
# ... una por una, o con un loop:
for fn in supabase/functions/*/; do
  supabase functions deploy "$(basename "$fn")"
done
```

## Generar tipos TypeScript

```bash
supabase gen types typescript --local > apps/web/types/database.generated.ts
```

Renombrar `database.generated.ts` a `database.types.ts` cuando se adopte como fuente real.

## Cron de RN8 (reservas vencidas)

Sugerencia: `pg_cron` invocando la Edge Function cada 5 minutos:

```sql
select cron.schedule(
  'finalizar-reservas-vencidas',
  '*/5 * * * *',
  $$
  select net.http_post(
    url := 'https://<project-ref>.functions.supabase.co/finalizar-reservas-vencidas',
    headers := jsonb_build_object('Authorization', 'Bearer ' || current_setting('app.cron_token')),
    body := '{}'::jsonb
  );
  $$
);
```