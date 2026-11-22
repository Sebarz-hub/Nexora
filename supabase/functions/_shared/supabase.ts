// supabase/functions/_shared/supabase.ts
// Cliente admin (service_role). OMITE RLS a propósito: usar solo en lógica de
// sistema que ya validó permisos por sí misma.

import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

export function getAdminClient(): SupabaseClient {
  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url) throw new Error("SUPABASE_URL no configurado.");
  if (!serviceKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY no configurado.");

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Cliente ligado al usuario que invoca la Edge Function (Authorization header).
 * Respeta RLS. Útil para verificar identidad antes de proceder.
 */
export function getUserClient(req: Request): SupabaseClient {
  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!url) throw new Error("SUPABASE_URL no configurado.");
  if (!anonKey) throw new Error("SUPABASE_ANON_KEY no configurado.");

  const authHeader = req.headers.get("Authorization") ?? "";
  return createClient(url, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false },
  });
}