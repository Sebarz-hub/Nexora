'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { contextoActual } from '@/lib/auth';
import { puede } from '@/lib/permisos';
import { porCampo, type EstadoForm } from '@/lib/estado-form';
import { espacioSchema, idSchema } from '@/lib/validations/espacio';
import { ESTADOS_ESPACIO } from '@/lib/tipos';

export async function guardarEspacio(_previo: EstadoForm, datos: FormData): Promise<EstadoForm> {
  const { supabase, rol } = await contextoActual();
  const idCrudo = datos.get('id');
  const id = typeof idCrudo === 'string' && idCrudo ? idCrudo : null;
  if (id && !idSchema.safeParse(id).success) return { error: 'Espacio no válido.' };
  if (!puede(rol, 'espacios', id ? 'editar' : 'crear')) return { error: 'No tienes permiso para esta acción.' };

  const parsed = espacioSchema.safeParse(Object.fromEntries(datos));
  if (!parsed.success) return { errores: porCampo(parsed.error) };

  if (id && parsed.data.estado !== 'activo') {
    const { data: previo } = await supabase.from('espacios').select('estado').eq('id', id).maybeSingle();
    if (previo?.estado === 'activo') {
      const { count } = await supabase.from('reservas').select('id', { count: 'exact', head: true })
        .eq('espacio_id', id).in('estado', ['pendiente', 'confirmada']).overlaps('rango', `[${new Date().toISOString()},)`);
      if (count && count > 0) return { errores: { estado: `Tiene ${count} reserva(s) vigentes o próximas. Cancélalas antes de cambiar el estado.` } };
    }
  }
  const consulta = id
    ? supabase.from('espacios').update(parsed.data).eq('id', id).select('id').maybeSingle()
    : supabase.from('espacios').insert(parsed.data).select('id').maybeSingle();
  const { data, error } = await consulta;
  if (error) {
    if (error.code === '23505') return { errores: { nombre: 'Ya existe un espacio con ese nombre en esa ubicación.' } };
    return { error: 'No se pudo guardar el espacio. Inténtalo de nuevo.' };
  }
  if (!data) return { error: 'No tienes permiso o el espacio ya no existe.' };
  revalidatePath('/espacios');
  redirect(`/espacios/${data.id}`);
}

export async function cambiarEstadoEspacio(id: string, estado: string): Promise<EstadoForm> {
  const { supabase, rol } = await contextoActual();
  if (!idSchema.safeParse(id).success) return { error: 'Espacio no válido.' };
  if (!puede(rol, 'espacios', 'desactivar')) return { error: 'No tienes permiso para esta acción.' };

  if (!(ESTADOS_ESPACIO as readonly string[]).includes(estado)) return { error: 'Estado no válido.' };
  if (estado !== 'activo') {
    // PROPUESTA: no se desactiva un espacio con reservas vigentes o futuras.
    const { count } = await supabase.from('reservas').select('id', { count: 'exact', head: true })
      .eq('espacio_id', id).in('estado', ['pendiente', 'confirmada']).overlaps('rango', `[${new Date().toISOString()},)`);
    if (count && count > 0) return { error: `No puedes desactivarlo: tiene ${count} reserva(s) vigentes o próximas. Cancélalas primero.` };
  }
  const { data, error } = await supabase.from('espacios').update({ estado }).eq('id', id).select('id').maybeSingle();
  if (error || !data) return { error: 'No se pudo cambiar el estado del espacio.' };
  revalidatePath('/espacios');
  return {};
}
