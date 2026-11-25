'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { contextoActual } from '@/lib/auth';
import { puede } from '@/lib/permisos';
import { createAdminClient } from '@/lib/supabase/admin';
import { porCampo, type EstadoForm } from '@/lib/estado-form';
import { actualizarUsuarioSchema, cambioRolSchema, estadoUsuarioSchema, nuevoUsuarioSchema } from '@/lib/validations/usuario';

const SIN_PERMISO: EstadoForm = { error: 'No tienes permiso para esta acción.' };
const ULTIMO_ADMIN = 'No puedes quitar el último administrador del sistema.';

export async function crearUsuario(_previo: EstadoForm, datos: FormData): Promise<EstadoForm> {
  const { rol } = await contextoActual();
  if (!puede(rol, 'usuarios', 'crear')) return SIN_PERMISO;
  const parsed = nuevoUsuarioSchema.safeParse(Object.fromEntries(datos));
  if (!parsed.success) return { errores: porCampo(parsed.error) };
  const d = parsed.data;

  const admin = createAdminClient();
  // PROPUESTA: invitacion por correo (cap. 14: sin registro publico). Requiere SMTP y NEXT_PUBLIC_SITE_URL.
  const { data, error } = await admin.auth.admin.inviteUserByEmail(d.correo, {
    data: { nombre_completo: d.nombre_completo },
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/login`,
  });
  if (error || !data.user) {
    if (error && /already|registered|exists/i.test(error.message)) return { errores: { correo: 'Ya existe un usuario con ese correo.' } };
    return { error: 'No se pudo invitar al usuario. Inténtalo de nuevo.' };
  }
  const { error: errPerfil } = await admin.from('perfiles').upsert(
    { id: data.user.id, nombre_completo: d.nombre_completo, correo_contacto: d.correo, rol: d.rol, activo: true, institucion: d.organizacion || null },
    { onConflict: 'id' },
  );
  if (errPerfil) {
    await admin.auth.admin.deleteUser(data.user.id); // no dejar un usuario de Auth sin perfil
    return { error: 'No se pudo crear el perfil del usuario.' };
  }
  revalidatePath('/usuarios');
  redirect(`/usuarios/${data.user.id}`);
}

export async function actualizarUsuario(_previo: EstadoForm, datos: FormData): Promise<EstadoForm> {
  const { supabase, rol } = await contextoActual();
  if (!puede(rol, 'usuarios', 'editar')) return SIN_PERMISO;
  const parsed = actualizarUsuarioSchema.safeParse(Object.fromEntries(datos));
  if (!parsed.success) return { errores: porCampo(parsed.error) };
  const { id, nombre_completo, organizacion } = parsed.data;

  const { data: actual } = await supabase.from('perfiles').select('rol').eq('id', id).maybeSingle();
  if (!actual) return { error: 'El usuario ya no existe.' };
  if (actual.rol === 'externo' && !organizacion) return { errores: { organizacion: 'Escribe la organización del usuario externo.' } };

  const { data, error } = await supabase.from('perfiles').update({ nombre_completo, institucion: organizacion || null }).eq('id', id).select('id').maybeSingle();
  if (error || !data) return { error: 'No se pudieron guardar los cambios.' };
  revalidatePath(`/usuarios/${id}`);
  revalidatePath('/usuarios');
  return { ok: 'Cambios guardados.' };
}

export async function cambiarRol(usuarioId: string, nuevoRol: string): Promise<EstadoForm> {
  const { supabase, rol } = await contextoActual();
  if (!puede(rol, 'usuarios', 'editar')) return SIN_PERMISO;
  const parsed = cambioRolSchema.safeParse({ usuario_id: usuarioId, rol: nuevoRol });
  if (!parsed.success) return { error: 'Rol no válido.' };

  const { data: actual } = await supabase.from('perfiles').select('rol').eq('id', parsed.data.usuario_id).maybeSingle();
  if (!actual) return { error: 'El usuario ya no existe.' };
  if (actual.rol === parsed.data.rol) return { error: 'El usuario ya tiene ese rol.' };

  const { data, error } = await supabase.from('perfiles').update({ rol: parsed.data.rol }).eq('id', parsed.data.usuario_id).select('id').maybeSingle();
  if (error) return { error: error.code === 'P0001' ? ULTIMO_ADMIN : 'No se pudo cambiar el rol.' };
  if (!data) return SIN_PERMISO;
  revalidatePath(`/usuarios/${parsed.data.usuario_id}`);
  revalidatePath('/usuarios');
  return {};
}

export async function cambiarEstadoUsuario(usuarioId: string, activo: boolean): Promise<EstadoForm> {
  const { supabase, user, rol } = await contextoActual();
  if (!puede(rol, 'usuarios', 'desactivar')) return SIN_PERMISO;
  const parsed = estadoUsuarioSchema.safeParse({ usuario_id: usuarioId, activo });
  if (!parsed.success) return { error: 'Usuario no válido.' };
  if (!parsed.data.activo && parsed.data.usuario_id === user.id) return { error: 'No puedes desactivar tu propia cuenta.' };

  const { data, error } = await supabase.from('perfiles').update({ activo: parsed.data.activo }).eq('id', parsed.data.usuario_id).select('id').maybeSingle();
  if (error) return { error: error.code === 'P0001' ? ULTIMO_ADMIN : 'No se pudo cambiar el estado.' };
  if (!data) return SIN_PERMISO;
  revalidatePath(`/usuarios/${parsed.data.usuario_id}`);
  revalidatePath('/usuarios');
  return {};
}
