// supabase/functions/reporte-inventario/index.ts
// RF27 — Reporte de estado de inventario por espacio / categoría.

import { corsHeaders } from "../_shared/cors.ts";
import { getAdminClient } from "../_shared/supabase.ts";

const admin = getAdminClient();

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  // TODO: query sobre public.vw_estado_inventario con filtros opcionales.
  return new Response(
    JSON.stringify({ ok: true, message: "RF27 pendiente.", data: [] }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
});