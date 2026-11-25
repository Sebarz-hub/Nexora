import { redirect } from 'next/navigation';
import { Bell, User, LogOut } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { esRol, menuPara } from '@/lib/permisos';
import { Sidebar } from '@/components/layout/sidebar';
import { BottomNav } from '@/components/layout/bottom-nav';
import { cerrarSesion } from './actions';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: perfil } = await supabase.from('perfiles').select('nombre_completo, rol').eq('id', user.id).maybeSingle();
  if (!perfil || !esRol(perfil.rol)) redirect('/login?error=inactivo');

  const items = menuPara(perfil.rol);
  const iconBtn = 'flex h-11 w-11 items-center justify-center rounded-lg text-nexora-slate hover:bg-nexora-cloud focus-visible:outline focus-visible:outline-2 focus-visible:outline-nexora-blue';

  return (
    <div className="min-h-screen bg-nexora-cloud md:flex">
      <Sidebar items={items} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-nexora-slate/20 bg-white px-4 py-2">
          <p className="truncate text-sm font-medium">{perfil.nombre_completo}</p>
          <div className="flex items-center">
            <Link href="/notificaciones" aria-label="Notificaciones" className={iconBtn}><Bell className="h-5 w-5" aria-hidden /></Link>
            <Link href="/perfil" aria-label="Mi perfil" className={iconBtn}><User className="h-5 w-5" aria-hidden /></Link>
            <form action={cerrarSesion} className="hidden md:block">
              <button type="submit" aria-label="Cerrar sesión" className={iconBtn}><LogOut className="h-5 w-5" aria-hidden /></button>
            </form>
          </div>
        </header>
        <main className="flex-1 p-4 pb-24 md:p-8 md:pb-8">{children}</main>
      </div>
      <BottomNav items={items} cerrarSesion={cerrarSesion} />
    </div>
  );
}
