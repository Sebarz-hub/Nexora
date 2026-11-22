// supabase/functions/reporte-novedades/index.ts
// RF28 — Reporte de novedades con filtros por fecha, tipo, espacio.

import { corsHeaders } from "../_shared/cors.ts";
import { getAdminClient } from "../_shared/supabase.ts";

const admin = getAdminClient();

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  // TODO: query sobre public.vw_novedades.
  return new Response(
    JSON.stringify({ ok: true, message: "RF28 pendiente.", data: [] }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
});