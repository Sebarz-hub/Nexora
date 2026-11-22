// supabase/functions/finalizar-reservas-vencidas/index.ts
// RF23 / RN8 — Marcar como 'finalizada' toda reserva cuya fecha_fin ya pasó.
// Invocada por cron (pg_cron o GitHub Actions) cada N minutos.
//
// Latencia objetivo: < 5 s para 10 000 reservas (RNF08 indirecto).

import { corsHeaders } from "../_shared/cors.ts";
import { getAdminClient } from "../_shared/supabase.ts";

const admin = getAdminClient();

Deno.serve(async (_req: Request) => {
  if (_req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  // TODO: Implementar la transición de estado. Plan:
  //   1) UPDATE public.reservas
  //      SET estado = 'finalizada', updated_at = now()
  //      WHERE estado IN ('pendiente', 'confirmada')
  //        AND fecha_fin < now()
  //      RETURNING id, usuario_id, espacio_id;
  //   2) Por cada fila afectada, insertar en public.notificaciones
  //      con tipo='reserva_finalizada'.
  //   3) Devolver conteo + ids.

  return new Response(
    JSON.stringify({
      ok: true,
      message: "RN8 pendiente de implementar. Esta función es invocada por cron.",
      affected: 0,
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
});