import type { CookieAEscribir } from '@/lib/supabase/tipos';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

// Si ya tienes este helper en el repo, conserva el tuyo.
export function createClient() {
  const cookieStore = cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(lista: CookieAEscribir[]) {
        try {
          lista.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // En Server Components no se pueden escribir cookies; el middleware renueva la sesion.
        }
      },
    },
  });
}
