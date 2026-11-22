// supabase/functions/aprobar-reserva-externa/index.ts
// RF24 / RN4 — Aprobar (o rechazar) una reserva creada por un usuario externo.
// Envía notificación al solicitante.

import { corsHeaders } from "../_shared/cors.ts";
import { getAdminClient } from "../_shared/supabase.ts";

const admin = getAdminClient();

interface Payload {
  reserva_id: string;
  aprobar: boolean;
  observacion?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Método no permitido.", {
      status: 405,
      headers: corsHeaders,
    });
  }

  let payload: Payload;
  try {
    payload = await req.json();
  } catch {
    return new Response(
      JSON.stringify({ error: "JSON inválido." }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
  if (!payload.reserva_id || typeof payload.aprobar !== "boolean") {
    return new Response(
      JSON.stringify({ error: "Faltan campos: reserva_id, aprobar." }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  // TODO: Implementar.
  //   1) UPDATE public.reservas SET estado = ('confirmada'|'rechazada'),
  //      aprobada_por = auth.uid(), updated_at = now() WHERE id = $1
  //        AND estado = 'pendiente' AND es_externa = true
  //      RETURNING usuario_id.
  //   2) Insertar public.notificaciones (tipo='reserva_aprobada'|'reserva_rechazada').

  return new Response(
    JSON.stringify({
      ok: true,
      message: "Aprobación pendiente de implementar. RF24, RN4.",
      reserva_id: payload.reserva_id,
      aprobar: payload.aprobar,
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
});