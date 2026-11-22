# finalizar-reservas-vencidas

**Propósito:** Transición automática de reservas activas a `finalizada` cuando su `fecha_fin` ya pasó.

**RF / RN cubiertos:** RF23, RN8.

## Invocación

- **Trigger:** cron cada N minutos (sugerido: 5 min).
- **Mecanismo:** `pg_cron` con `net.http_post` o GitHub Actions con `curl`.

```sql
select cron.schedule(
  'finalizar-reservas-vencidas',
  '*/5 * * * *',
  $$ select net.http_post(
       url := current_setting('app.functions_url') || '/finalizar-reservas-vencidas',
       headers := jsonb_build_object(
         'Authorization', 'Bearer ' || current_setting('app.cron_token'),
         'Content-Type', 'application/json'
       ),
       body := '{}'::jsonb
     ); $$
);
```

## Estado actual

Skeleton. Falta el `UPDATE` real + inserciones en `notificaciones`.
Próxima tarea SDD: `feat(reservas): RN8 auto-finalización`.