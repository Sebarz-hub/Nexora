import { notFound } from 'next/navigation';
import { contextoActual } from '@/lib/auth';
import { esRol } from '@/lib/permisos';
import { ETIQUETA_ROL } from '@/lib/tipos';
import { formatearFechaHora } from '@/lib/fechas';
import { idSchema } from '@/lib/validations/espacio';
import { Etiqueta } from '@/components/ui/etiqueta';
import { BotonConfirmado } from '@/components/ui/boton-confirmado';
import { cambiarEstadoUsuario } from '../actions';
import { CambiarRol } from './cambiar-rol';
import { UsuarioEditarForm } from './usuario-editar-form';

const CAMPOS: Record<string, string> = { rol: 'Rol', activo: 'Estado', nombre_completo: 'Nombre', correo_contacto: 'Correo', institucion: 'Organización' };

function valor(campo: string, v: string | null): string {
  if (v === null || v === '') return 'vacío';
  if (campo === 'rol') return esRol(v) ? ETIQUETA_ROL[v] : v;
  if (campo === 'activo') return v === 'true' ? 'Activo' : 'Inactivo';
  return v;
}

export default async function DetalleUsuario({ params }: { params: { id: string } }) {
  const { supabase, user } = await contextoActual();
  if (!idSchema.safeParse(params.id).success) notFound();
  const { data: u } = await supabase.from('perfiles').select('id, nombre_completo, correo_contacto, rol, activo, institucion, ultimo_acceso').eq('id', params.id).maybeSingle();
  if (!u || !esRol(u.rol)) notFound();

  const { data: historial } = await supabase.from('usuario_historial')
    .select('id, campo, valor_anterior, valor_nuevo, cambiado_por, created_at').eq('usuario_id', u.id).order('created_at', { ascending: false }).limit(50);
  const ids = Array.from(new Set((historial ?? []).map((h) => h.cambiado_por).filter(Boolean))) as string[];
  const { data: autores } = ids.length ? await supabase.from('perfiles').select('id, nombre_completo').in('id', ids) : { data: [] as { id: string; nombre_completo: string }[] };
  const nombreDe = (id: string | null) => (id ? autores?.find((a) => a.id === id)?.nombre_completo ?? 'Usuario eliminado' : 'Sistema');
  const esUnoMismo = u.id === user.id;

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-2xl font-bold">{u.nombre_completo}</h1>
          <Etiqueta tono={u.activo ? 'exito' : 'neutro'}>{u.activo ? 'Activo' : 'Inactivo'}</Etiqueta>
        </div>
        <p className="text-sm text-nexora-slate">{u.correo_contacto ?? 'Sin correo'} · Última conexión: {u.ultimo_acceso ? formatearFechaHora(new Date(u.ultimo_acceso)) : 'Nunca'}</p>
      </div>

      <section aria-labelledby="datos" className="space-y-3">
        <h2 id="datos" className="text-lg font-semibold">Datos</h2>
        <UsuarioEditarForm usuario={{ id: u.id, nombre_completo: u.nombre_completo, organizacion: u.institucion, correo: u.correo_contacto }} />
      </section>

      <section aria-labelledby="acceso" className="space-y-4">
        <h2 id="acceso" className="text-lg font-semibold">Acceso</h2>
        <CambiarRol usuarioId={u.id} nombre={u.nombre_completo} rolActual={u.rol} />
        <BotonConfirmado
          etiqueta={u.activo ? 'Desactivar usuario' : 'Activar usuario'}
          titulo={u.activo ? 'Desactivar usuario' : 'Activar usuario'}
          descripcion={u.activo ? `${u.nombre_completo} no podrá iniciar sesión ni usar el sistema hasta que lo actives de nuevo.` : `${u.nombre_completo} podrá volver a iniciar sesión.`}
          confirmar={u.activo ? 'Desactivar' : 'Activar'} peligro={u.activo}
          deshabilitado={esUnoMismo && u.activo}
          accion={cambiarEstadoUsuario.bind(null, u.id, !u.activo)} />
        {esUnoMismo && u.activo && <p className="text-xs text-nexora-slate">No puedes desactivar tu propia cuenta.</p>}
      </section>

      <section aria-labelledby="historial" className="space-y-3">
        <h2 id="historial" className="text-lg font-semibold">Historial</h2>
        {(historial ?? []).length === 0 ? (
          <p className="text-sm text-nexora-slate">Aún no hay cambios registrados para este usuario.</p>
        ) : (
          <ul className="divide-y divide-nexora-slate/10 rounded-xl border border-nexora-slate/20 bg-white">
            {(historial ?? []).map((h) => (
              <li key={h.id} className="p-3 text-sm">
                <p><span className="font-medium">{CAMPOS[h.campo] ?? h.campo}:</span> {valor(h.campo, h.valor_anterior)} → {valor(h.campo, h.valor_nuevo)}</p>
                <p className="text-xs text-nexora-slate">{formatearFechaHora(new Date(h.created_at))} · por {nombreDe(h.cambiado_por)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
