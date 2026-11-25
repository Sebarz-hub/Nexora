'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, LogOut, MoreHorizontal, User } from 'lucide-react';
import type { ItemMenu } from '@/lib/permisos';
import { iconoDe } from './iconos';

const PRIMARIOS = ['/dashboard', '/espacios', '/reservas', '/inventario'];

export function BottomNav({ items, cerrarSesion }: { items: ItemMenu[]; cerrarSesion: () => Promise<void> }) {
  const pathname = usePathname();
  const [abierto, setAbierto] = useState(false);
  const principales = items.filter((i) => PRIMARIOS.includes(i.href));
  const resto = items.filter((i) => !PRIMARIOS.includes(i.href));
  const base = 'flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-nexora-blue';
  const enlaceMas = 'flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm hover:bg-nexora-cloud';

  return (
    <div className="md:hidden">
      {abierto && (
        <div className="fixed inset-x-0 bottom-16 z-20 border-t border-nexora-slate/20 bg-white p-3 shadow-lg" role="menu">
          {resto.map((i) => {
            const Icono = iconoDe(i.icono);
            return <Link key={i.href} href={i.href} onClick={() => setAbierto(false)} className={enlaceMas}><Icono className="h-5 w-5" aria-hidden />{i.etiqueta}</Link>;
          })}
          <Link href="/notificaciones" onClick={() => setAbierto(false)} className={enlaceMas}><Bell className="h-5 w-5" aria-hidden />Notificaciones</Link>
          <Link href="/perfil" onClick={() => setAbierto(false)} className={enlaceMas}><User className="h-5 w-5" aria-hidden />Perfil</Link>
          <form action={cerrarSesion}>
            <button type="submit" className={`${enlaceMas} w-full text-red-600`}><LogOut className="h-5 w-5" aria-hidden />Cerrar sesión</button>
          </form>
        </div>
      )}
      <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-nexora-slate/20 bg-white pb-[env(safe-area-inset-bottom)]">
        {principales.map((i) => {
          const Icono = iconoDe(i.icono);
          const activo = pathname === i.href || pathname.startsWith(`${i.href}/`);
          return (
            <Link key={i.href} href={i.href} aria-current={activo ? 'page' : undefined} className={`${base} ${activo ? 'font-medium text-nexora-blue' : 'text-nexora-slate'}`}>
              <Icono className="h-5 w-5" aria-hidden />{i.etiquetaMovil ?? i.etiqueta}
            </Link>
          );
        })}
        <button type="button" onClick={() => setAbierto((a) => !a)} aria-expanded={abierto} className={`${base} text-nexora-slate`}>
          <MoreHorizontal className="h-5 w-5" aria-hidden />Más
        </button>
      </nav>
    </div>
  );
}
