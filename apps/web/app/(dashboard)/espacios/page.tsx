import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { contextoActual } from '@/lib/auth';
import { puede } from '@/lib/permisos';
import { ESTADOS_ESPACIO, ETIQUETA_ESTADO_ESPACIO, ETIQUETA_TIPO, TIPOS_ESPACIO, type EstadoEspacio, type TipoEspacio } from '@/lib/tipos';
import { Etiqueta } from '@/components/ui/etiqueta';
import { EstadoVacio } from '@/components/ui/estado-vacio';
import { estiloCampo } from '@/components/ui/campo';

export const metadata = { title: 'Espacios · NEXORA' };

export default async function EspaciosPage({ searchParams }: { searchParams: { q?: string; tipo?: string; estado?: string } }) {
  const { supabase, rol } = await contextoActual();
  const q = (searchParams.q ?? '').replace(/[,()%*\\]/g, ' ').trim();
  const tipo = TIPOS_ESPACIO.includes(searchParams.tipo as TipoEspacio) ? (searchParams.tipo as TipoEspacio) : '';
  const estado = ESTADOS_ESPACIO.includes(searchParams.estado as EstadoEspacio) ? (searchParams.estado as EstadoEspacio) : '';

  let consulta = supabase.from('espacios').select('id, nombre, tipo, ubicacion, capacidad, estado').order('nombre');
  if (q) consulta = consulta.or(`nombre.ilike.%${q}%,ubicacion.ilike.%${q}%`);
  if (tipo) consulta = consulta.eq('tipo', tipo);
  if (estado) consulta = consulta.eq('estado', estado);
  const { data: espacios, error } = await consulta;
  if (error) throw new Error('No se pudieron cargar los espacios');

  const hayFiltros = Boolean(q || tipo || estado);
  const nuevo = puede(rol, 'espacios', 'crear');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold">Espacios</h1>
        {nuevo && (
          <Link href="/espacios/nuevo" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-nexora-blue px-4 text-sm font-medium text-white">
            <Plus className="h-4 w-4" aria-hidden />Nuevo espacio
          </Link>
        )}
      </div>

      <form method="get" className="grid gap-2 md:grid-cols-[1fr_12rem_10rem_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 mt-0.5 h-4 w-4 -translate-y-1/2 text-nexora-slate" aria-hidden />
          <input name="q" defaultValue={q} placeholder="Buscar por nombre o ubicación" aria-label="Buscar espacios" className={`${estiloCampo} mt-0 pl-9`} />
        </div>
        <select name="tipo" defaultValue={tipo} aria-label="Filtrar por tipo" className={`${estiloCampo} mt-0`}>
          <option value="">Todos los tipos</option>
          {TIPOS_ESPACIO.map((t) => <option key={t} value={t}>{ETIQUETA_TIPO[t]}</option>)}
        </select>
        {rol !== 'externo' && (
          <select name="estado" defaultValue={estado} aria-label="Filtrar por estado" className={`${estiloCampo} mt-0`}>
            <option value="">Todos</option><option value="activo">Activos</option><option value="inactivo">Inactivos</option><option value="en_mantenimiento">En mantenimiento</option>
          </select>
        )}
        <button type="submit" className="min-h-11 rounded-lg border border-nexora-slate/40 bg-white px-4 text-sm">Filtrar</button>
      </form>

      {espacios.length === 0 ? (
        <EstadoVacio
          mensaje={hayFiltros ? 'Ningún espacio coincide con los filtros.' : 'Aún no hay espacios registrados.'}
          accion={hayFiltros ? { href: '/espacios', texto: 'Limpiar filtros' } : nuevo ? { href: '/espacios/nuevo', texto: 'Crear el primer espacio' } : undefined}
        />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {espacios.map((e) => (
            <li key={e.id}>
              <Link href={`/espacios/${e.id}`} className="block rounded-xl border border-nexora-slate/20 bg-white p-4 hover:border-nexora-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-nexora-blue">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-medium">{e.nombre}</h2>
                  <Etiqueta tono={ETIQUETA_ESTADO_ESPACIO[e.estado as EstadoEspacio]?.tono ?? 'neutro'}>{ETIQUETA_ESTADO_ESPACIO[e.estado as EstadoEspacio]?.texto ?? e.estado}</Etiqueta>
                </div>
                <p className="mt-1 text-sm text-nexora-slate">{ETIQUETA_TIPO[e.tipo as TipoEspacio] ?? e.tipo} · {e.ubicacion}</p>
                <p className="mt-1 text-sm text-nexora-slate">Capacidad: {e.capacidad} personas</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
