import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { esRol, type Rol } from '@/lib/permisos';

/** Usuario autenticado y su rol. Las paginas y acciones lo usan; la seguridad real sigue en RLS. */
export async function contextoActual() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: perfil } = await supabase.from('perfiles').select('rol, activo').eq('id', user.id).maybeSingle();
  if (!perfil || !perfil.activo || !esRol(perfil.rol)) redirect('/login?error=inactivo');
  return { supabase, user, rol: perfil.rol as Rol };
}
