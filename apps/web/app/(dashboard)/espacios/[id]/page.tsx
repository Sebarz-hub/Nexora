import Link from 'next/link';
import { notFound } from 'next/navigation';
import { contextoActual } from '@/lib/auth';
import { puede } from '@/lib/permisos';
import { ETIQUETA_ESTADO_ESPACIO, ETIQUETA_ESTADO_ITEM, ETIQUETA_TIPO, type EstadoEspacio, type TipoEspacio } from '@/lib/tipos';
import { formatearRango, parseRango } from '@/lib/fechas';
import { idSchema } from '@/lib/validations/espacio';
import { Etiqueta } from '@/components/ui/etiqueta';
import { BotonConfirmado } from '@/components/ui/boton-confirmado';
import { cambiarEstadoEspacio } from '../actions';

export default async function DetalleEspacio({ params }: { params: { id: string } }) {
  const { supabase, rol } = await contextoActual();
  if (!idSchema.safeParse(params.id).success) notFound();
  const { data: espacio } = await supabase.from('espacios').select('id, nombre, tipo, ubicacion, capacidad, descripcion, estado').eq('id', params.id).maybeSingle();
  if (!espacio) notFound();
  const esActivo = espacio.estado === 'activo';

  const verInventario = puede(rol, 'inventario', 'leer');
  const [inventario, reservas] = await Promise.all([
    verInventario
      ? supabase.from('inventario_items').select('id, nombre, categoria, cantidad, estado').eq('espacio_id', espacio.id).order('nombre')
      : Promise.resolve({ data: [] as { id: string; nombre: string; categoria: string | null; cantidad: number; estado: string }[] }),
    supabase.from('reservas').select('id, rango, estado, motivo').eq('espacio_id', espacio.id)
      .in('estado', ['pendiente', 'confirmada']).overlaps('rango', `[${new Date().toISOString()},)`).limit(20),
  ]);

  const proximas = (reservas.data ?? [])
    .map((r) => ({ ...r, r: parseRango(String(r.rango)) }))
    .filter((r) => r.r)
    .sort((a, b) => a.r!.inicio.getTime() - b.r!.inicio.getTime())
    .slice(0, 5);

  const admin = puede(rol, 'espacios', 'editar');
  const puedeReservar = esActivo && puede(rol, 'reservas', 'crear');

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-2xl font-bold">{espacio.nombre}</h1>
          <Etiqueta tono={ETIQUETA_ESTADO_ESPACIO[espacio.estado as EstadoEspacio]?.tono ?? 'neutro'}>{ETIQUETA_ESTADO_ESPACIO[espacio.estado as EstadoEspacio]?.texto ?? espacio.estado}</Etiqueta>
        </div>
        <p className="text-sm text-nexora-slate">
          {ETIQUETA_TIPO[espacio.tipo as TipoEspacio] ?? espacio.tipo} · {espacio.ubicacion} · Capacidad: {espacio.capacidad} personas
        </p>
        {espacio.descripcion && <p className="text-sm">{espacio.descripcion}</p>}
        <div className="flex flex-wrap gap-2 pt-2">
          {puedeReservar && (
            <Link href={`/reservas/nueva?espacio=${espacio.id}`} className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-nexora-blue px-4 text-sm font-medium text-white md:w-auto">
              Reservar este espacio
            </Link>
          )}
          {admin && (
            <>
              <Link href={`/espacios/${espacio.id}/editar`} className="inline-flex min-h-11 items-center rounded-lg border border-nexora-slate/40 px-4 text-sm">Editar</Link>
              <BotonConfirmado
                etiqueta={esActivo ? 'Desactivar' : 'Activar'}
                titulo={esActivo ? 'Desactivar espacio' : 'Activar espacio'}
                descripcion={esActivo ? 'El espacio dejará de aparecer para reservas. Podrás activarlo de nuevo cuando quieras.' : 'El espacio volverá a estar disponible para reservas.'}
                confirmar={esActivo ? 'Desactivar' : 'Activar'}
                peligro={esActivo}
                accion={cambiarEstadoEspacio.bind(null, espacio.id, esActivo ? 'inactivo' : 'activo')}
              />
            </>
          )}
        </div>
      </div>

      {verInventario && (
        <section aria-labelledby="inv" className="space-y-2">
          <h2 id="inv" className="text-lg font-semibold">Inventario</h2>
          {(inventario.data ?? []).length === 0 ? (
            <p className="text-sm text-nexora-slate">Este espacio no tiene ítems de inventario registrados.</p>
          ) : (
            <ul className="divide-y divide-nexora-slate/10 rounded-xl border border-nexora-slate/20 bg-white">
              {(inventario.data ?? []).map((i) => {
                const est = ETIQUETA_ESTADO_ITEM[i.estado] ?? { texto: i.estado, tono: 'neutro' as const };
                return (
                  <li key={i.id} className="flex items-center justify-between gap-3 p-3">
                    <div>
                      <p className="text-sm font-medium">{i.nombre}</p>
                      <p className="text-xs text-nexora-slate">{i.categoria} · Cantidad: {i.cantidad}</p>
                    </div>
                    <Etiqueta tono={est.tono}>{est.texto}</Etiqueta>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      <section aria-labelledby="res" className="space-y-2">
        <h2 id="res" className="text-lg font-semibold">Próximas reservas</h2>
        {proximas.length === 0 ? (
          <p className="text-sm text-nexora-slate">No hay reservas próximas.</p>
        ) : (
          <ul className="space-y-2">
            {proximas.map((p) => (
              <li key={p.id} className="flex items-start justify-between gap-3 rounded-xl border border-nexora-slate/20 bg-white p-3">
                <div>
                  <p className="text-sm font-medium">{formatearRango(p.r!.inicio, p.r!.fin)}</p>
                  {p.motivo && <p className="text-xs text-nexora-slate">{p.motivo}</p>}
                </div>
                <Etiqueta tono={p.estado === 'confirmada' ? 'exito' : 'aviso'}>{p.estado === 'confirmada' ? 'Confirmada' : 'Pendiente'}</Etiqueta>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
