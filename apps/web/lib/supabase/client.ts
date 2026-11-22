// apps/web/lib/supabase/client.ts
// Cliente de Supabase para Client Components (navegador).
// Usa createBrowserClient de @supabase/ssr para mantener cookies sincronizadas.

"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database.types";

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL no está definido.");
  }
  if (!anonKey) {
    throw new Error("NEXT_PUBLIC_SUPABASE_ANON_KEY no está definido.");
  }

  return createBrowserClient<Database>(url, anonKey);
}