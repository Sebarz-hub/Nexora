// supabase/functions/reporte-ocupacion/index.ts
// RF26 — Reporte de ocupación de espacios.
// Estrategia: vista vw_ocupacion_espacios + agregación por rango de fechas
// recibido por query string. Latencia objetivo < 10 s (RNF08).

import { corsHeaders } from "../_shared/cors.ts";
import { getAdminClient } from "../_shared/supabase.ts";

const admin = getAdminClient();

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  // TODO:
  //   const url = new URL(req.url);
  //   const desde = url.searchParams.get('desde') ?? '2025-01-01';
  //   const hasta = url.searchParams.get('hasta') ?? '2026-12-31';
  //   const { data } = await admin
  //     .from('vw_ocupacion_espacios')
  //     .select('*')
  //     .gte('fecha_inicio', desde)
  //     .lte('fecha_fin', hasta);
  //   return json({ ok: true, data });

  return new Response(
    JSON.stringify({ ok: true, message: "RF26 pendiente.", data: [] }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
});