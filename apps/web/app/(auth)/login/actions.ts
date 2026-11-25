'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { loginSchema } from '@/lib/validations/auth';

export type EstadoLogin = { error?: string; correo?: string };

function destinoSeguro(next: FormDataEntryValue | null): string {
  const v = typeof next === 'string' ? next : '';
  return v.startsWith('/') && !v.startsWith('//') && !v.startsWith('/login') ? v : '/dashboard';
}

export async function iniciarSesion(_previo: EstadoLogin, formData: FormData): Promise<EstadoLogin> {
  const parsed = loginSchema.safeParse({ correo: formData.get('correo'), contrasena: formData.get('contrasena') });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Revisa los datos.', correo: String(formData.get('correo') ?? '') };

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: parsed.data.correo, password: parsed.data.contrasena });
  if (error) {
    if (error.status === 429) {
      return { error: 'Demasiados intentos. Espera unos minutos antes de volver a intentarlo.', correo: parsed.data.correo };
    }
    return { error: 'Correo o contraseña incorrectos.', correo: parsed.data.correo }; // mensaje generico
  }
  redirect(destinoSeguro(formData.get('next')));
}
