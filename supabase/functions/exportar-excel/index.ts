// supabase/functions/exportar-excel/index.ts
// RF30 — Exportar reporte a XLSX y entregarlo vía URL firmada.

import { corsHeaders } from "../_shared/cors.ts";
import { getAdminClient } from "../_shared/supabase.ts";

const admin = getAdminClient();

interface Payload {
  reporte: "ocupacion" | "inventario" | "novedades";
  parametros: Record<string, unknown>;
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

  // TODO:
  //   1) Construir XLSX (recomendado: SheetJS / xlsx en Deno vía esm.sh).
  //   2) Subir a Storage bucket 'reportes/'.
  //   3) Devolver URL firmada.

  return new Response(
    JSON.stringify({
      ok: true,
      message: "RF30 Excel pendiente de implementar.",
      reporte: payload.reporte,
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
});