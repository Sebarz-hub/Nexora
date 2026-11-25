'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ItemMenu } from '@/lib/permisos';
import { iconoDe } from './iconos';

export function Sidebar({ items }: { items: ItemMenu[] }) {
  const pathname = usePathname();
  return (
    <aside className="hidden w-60 shrink-0 flex-col bg-nexora-navy p-4 text-white md:flex">
      <p className="mb-6 px-2 font-display text-xl font-bold">NEXORA</p>
      <nav aria-label="Principal" className="flex flex-col gap-1">
        {items.map((i) => {
          const Icono = iconoDe(i.icono);
          const activo = pathname === i.href || pathname.startsWith(`${i.href}/`);
          return (
            <Link key={i.href} href={i.href} aria-current={activo ? 'page' : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${activo ? 'bg-nexora-blue font-medium' : 'hover:bg-white/10'}`}>
              <Icono className="h-5 w-5" aria-hidden />
              {i.etiqueta}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
