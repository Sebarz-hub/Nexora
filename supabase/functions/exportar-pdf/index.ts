// supabase/functions/exportar-pdf/index.ts
// RF30 — Exportar reporte a PDF y guardarlo en Storage bucket 'reportes/'.
// Devuelve URL firmada para descarga.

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
  //   1) Generar el PDF (Deno + pdf-lib o puppeteer).
  //   2) Subir a Storage bucket 'reportes/{reporte}/{timestamp}.pdf'.
  //   3) createSignedUrl con expiración 24h.
  //   4) Devolver { url }.

  return new Response(
    JSON.stringify({
      ok: true,
      message: "RF30 PDF pendiente de implementar.",
      reporte: payload.reporte,
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
});