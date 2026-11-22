// supabase/functions/validar-reserva/index.ts
// RF11 / RN3 — Validar que una reserva NO se solape con otras activas del mismo
// espacio y crear la reserva en estado 'confirmada' (o 'pendiente' si es externa).
//
// Latencia objetivo: < 200 ms (RNF08 indirecto).
// Concurrencia: índice GiST sobre tstzrange + lock en la operación.

import { corsHeaders } from "../_shared/cors.ts";
import { getAdminClient } from "../_shared/supabase.ts";
import type { ReservaInput } from "../_shared/types.ts";

// deno-lint-ignore no-explicit-any
const admin = getAdminClient();

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return json({ error: "Método no permitido." }, 405);
  }

  let body: ReservaInput;
  try {
    body = await req.json();
  } catch {
    return json({ error: "JSON inválido." }, 400);
  }

  // TODO: validación con zod (mover a lib/validations al implementar).
  if (!body.espacio_id || !body.fecha_inicio || !body.fecha_fin) {
    return json(
      { error: "Faltan campos obligatorios: espacio_id, fecha_inicio, fecha_fin." },
      400,
    );
  }

  const inicio = new Date(body.fecha_inicio);
  const fin = new Date(body.fecha_fin);
  if (Number.isNaN(inicio.getTime()) || Number.isNaN(fin.getTime())) {
    return json({ error: "Fechas inválidas." }, 400);
  }
  if (fin <= inicio) {
    return json({ error: "fecha_fin debe ser mayor que fecha_inicio." }, 400);
  }

  // TODO: verificar reglas de horario global desde public.configuracion_sistema.
  // TODO: verificar rol del solicitante desde auth.uid().

  // RN3 — Detección de solapamientos usando el índice GiST.
  const { data: conflictos, error: overlapError } = await admin
    .rpc("reservas_solapa", {
      p_espacio_id: body.espacio_id,
      p_inicio: body.fecha_inicio,
      p_fin: body.fecha_fin,
    });

  if (overlapError) {
    // Fallback: query directa con tstzrange hasta crear la función SQL.
    const { data: fallback, error: fbErr } = await admin
      .from("reservas")
      .select("id, fecha_inicio, fecha_fin")
      .eq("espacio_id", body.espacio_id)
      .in("estado", ["pendiente", "confirmada"])
      .lte("fecha_inicio", body.fecha_fin)
      .gte("fecha_fin", body.fecha_inicio);
    if (fbErr) {
      return json({ error: "Error al consultar solapamientos." }, 500);
    }
    if (fallback && fallback.length > 0) {
      return json(
        { error: "El espacio ya está reservado en ese horario.", conflictos: fallback },
        409,
      );
    }
  } else if (conflictos && conflictos.length > 0) {
    return json(
      { error: "El espacio ya está reservado en ese horario.", conflictos },
      409,
    );
  }

  // TODO: crear la reserva (insert). La lógica completa debe:
  //   1) Tomar auth.uid() desde el JWT del request.
  //   2) Insertar en public.reservas (el trigger force_estado_externo se aplica).
  //   3) Devolver id y comprobante_codigo.

  return json(
    {
      ok: true,
      message:
        "Validación RN3 OK. Lógica de INSERT se implementa en la tarea SDD siguiente.",
    },
    200,
  );
});

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}