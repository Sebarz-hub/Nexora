import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const URL = process.env.SUPABASE_URL ?? 'http://127.0.0.1:54321';
export const ANON = process.env.SUPABASE_ANON_KEY;
export const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const CLAVE = 'Nexora-dev-2026!';
export const USUARIOS = {
  admin: 'camila.torres@sena.edu.co', rector: 'laura.gomez@sena.edu.co', docente: 'carlos.perez@sena.edu.co',
  personal: 'julian.ortiz@sena.edu.co', externo: 'contacto@fundacioneducar.example',
} as const;

const cache = new Map<string, SupabaseClient>();
export async function como(rol: keyof typeof USUARIOS) {
  if (cache.has(rol)) return cache.get(rol)!;
  const c = createClient(URL, ANON!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await c.auth.signInWithPassword({ email: USUARIOS[rol], password: CLAVE });
  if (error) throw new Error(`No se pudo iniciar sesión como ${rol}: ${error.message}`);
  cache.set(rol, c);
  return c;
}
export const denegado = (r: { error: unknown; data: unknown }) => r.error != null || (Array.isArray(r.data) && r.data.length === 0);
