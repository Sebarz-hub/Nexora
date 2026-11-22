// apps/web/lib/supabase/server.ts
// Cliente de Supabase para Server Components, Route Handlers y Server Actions.
// Maneja cookies de Next.js con cookies() de next/headers.

import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database.types";

export function createClient() {
  const cookieStore = cookies();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL no está definido.");
  if (!anonKey) throw new Error("NEXT_PUBLIC_SUPABASE_ANON_KEY no está definido.");

  return createServerClient<Database>(url, anonKey, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value;
      },
      set(name: string, value: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value, ...options });
        } catch {
          // Server Components no pueden setear cookies. El middleware los refresca.
        }
      },
      remove(name: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value: "", ...options });
        } catch {
          // ver nota arriba.
        }
      },
    },
  });
}