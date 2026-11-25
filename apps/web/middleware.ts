import type { CookieAEscribir } from '@/lib/supabase/tipos';
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { esRol, rutaPermitida } from '@/lib/permisos';

const PUBLICAS = ['/login', '/recuperar'];

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(lista: CookieAEscribir[]) {
        lista.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        lista.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Redirige conservando las cookies de sesion renovadas.
  const redirigir = (ruta: string, params?: Record<string, string>) => {
    const url = request.nextUrl.clone();
    url.pathname = ruta;
    url.search = '';
    Object.entries(params ?? {}).forEach(([k, v]) => url.searchParams.set(k, v));
    const r = NextResponse.redirect(url);
    response.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };

  const { pathname } = request.nextUrl;
  const esPublica = PUBLICAS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const {
    data: { user },
  } = await supabase.auth.getUser(); // valida el JWT contra Auth; no usar getSession aqui

  if (!user) return esPublica ? response : redirigir('/login', { next: pathname });

  const { data: perfil } = await supabase.from('perfiles').select('rol, activo').eq('id', user.id).maybeSingle();
  if (!perfil || !perfil.activo || !esRol(perfil.rol)) {
    await supabase.auth.signOut();
    return redirigir('/login', { error: 'inactivo' });
  }

  if (esPublica || pathname === '/') return redirigir('/dashboard');
  if (!rutaPermitida(perfil.rol, pathname)) return redirigir('/dashboard', { acceso: 'denegado' });
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|workbox-.*|icons/.*|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'],
};
