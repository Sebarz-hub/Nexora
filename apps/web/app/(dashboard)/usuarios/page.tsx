import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { contextoActual } from '@/lib/auth';
import { ROLES, esRol } from '@/lib/permisos';
import { ETIQUETA_ROL } from '@/lib/tipos';
import { formatearFechaHora } from '@/lib/fechas';
import { Etiqueta } from '@/components/ui/etiqueta';
import { EstadoVacio } from '@/components/ui/estado-vacio';
import { estiloCampo } from '@/components/ui/campo';

export const metadata = { title: 'Usuarios · NEXORA' };

export default async function UsuariosPage({ searchParams }: { searchParams: { q?: string; rol?: string; estado?: string } }) {
  const { supabase } = await contextoActual();
  const q = (searchParams.q ?? '').replace(/[,()%*\\]/g, ' ').trim();
  const rol = esRol(searchParams.rol) ? searchParams.rol : '';
  const estado = searchParams.estado === 'activo' || searchParams.estado === 'inactivo' ? searchParams.estado : '';

  let consulta = supabase.from('perfiles').select('id, nombre_completo, correo_contacto, rol, activo, ultimo_acceso').order('nombre_completo');
  if (q) consulta = consulta.or(`nombre_completo.ilike.%${q}%,correo_contacto.ilike.%${q}%`);
  if (rol) consulta = consulta.eq('rol', rol);
  if (estado) consulta = consulta.eq('activo', estado === 'activo');
  const { data: usuarios, error } = await consulta;
  if (error) throw new Error('No se pudieron cargar los usuarios');

  const conectado = (u: string | null) => (u ? formatearFechaHora(new Date(u)) : 'Nunca');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold">Usuarios</h1>
        <Link href="/usuarios/nuevo" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-nexora-blue px-4 text-sm font-medium text-white">
          <Plus className="h-4 w-4" aria-hidden />Nuevo usuario
        </Link>
      </div>

      <form method="get" className="grid gap-2 md:grid-cols-[1fr_12rem_10rem_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 mt-0.5 h-4 w-4 -translate-y-1/2 text-nexora-slate" aria-hidden />
          <input name="q" defaultValue={q} placeholder="Buscar por nombre o correo" aria-label="Buscar usuarios" className={`${estiloCampo} mt-0 pl-9`} />
        </div>
        <select name="rol" defaultValue={rol} aria-label="Filtrar por rol" className={`${estiloCampo} mt-0`}>
          <option value="">Todos los roles</option>
          {ROLES.map((r) => <option key={r} value={r}>{ETIQUETA_ROL[r]}</option>)}
        </select>
        <select name="estado" defaultValue={estado} aria-label="Filtrar por estado" className={`${estiloCampo} mt-0`}>
          <option value="">Todos</option><option value="activo">Activos</option><option value="inactivo">Inactivos</option>
        </select>
        <button type="submit" className="min-h-11 rounded-lg border border-nexora-slate/40 bg-white px-4 text-sm">Filtrar</button>
      </form>

      {usuarios.length === 0 ? (
        <EstadoVacio mensaje="Ningún usuario coincide con los filtros." accion={{ href: '/usuarios', texto: 'Limpiar filtros' }} />
      ) : (
        <>
          <ul className="space-y-2 md:hidden">
            {usuarios.map((u) => (
              <li key={u.id}>
                <Link href={`/usuarios/${u.id}`} className="block rounded-xl border border-nexora-slate/20 bg-white p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium">{u.nombre_completo}</p>
                    <Etiqueta tono={u.activo ? 'exito' : 'neutro'}>{u.activo ? 'Activo' : 'Inactivo'}</Etiqueta>
                  </div>
                  <p className="text-sm text-nexora-slate">{u.correo_contacto ?? '—'}</p>
                  <p className="mt-1 text-xs text-nexora-slate">{ETIQUETA_ROL[u.rol as keyof typeof ETIQUETA_ROL] ?? u.rol} · Última conexión: {conectado(u.ultimo_acceso)}</p>
                </Link>
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto rounded-xl border border-nexora-slate/20 bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-nexora-cloud text-nexora-slate">
                <tr>{['Nombre', 'Correo', 'Rol', 'Estado', 'Última conexión'].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-nexora-slate/10">
                {usuarios.map((u) => (
                  <tr key={u.id} className="hover:bg-nexora-cloud/60">
                    <td className="px-4 py-3"><Link href={`/usuarios/${u.id}`} className="font-medium text-nexora-blue underline">{u.nombre_completo}</Link></td>
                    <td className="px-4 py-3">{u.correo_contacto ?? '—'}</td>
                    <td className="px-4 py-3">{ETIQUETA_ROL[u.rol as keyof typeof ETIQUETA_ROL] ?? u.rol}</td>
                    <td className="px-4 py-3"><Etiqueta tono={u.activo ? 'exito' : 'neutro'}>{u.activo ? 'Activo' : 'Inactivo'}</Etiqueta></td>
                    <td className="px-4 py-3">{conectado(u.ultimo_acceso)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
