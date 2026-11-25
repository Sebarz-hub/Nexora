export const ROLES = ['admin', 'rector', 'docente', 'personal', 'externo'] as const;
export type Rol = (typeof ROLES)[number];
export type Recurso = 'usuarios' | 'espacios' | 'inventario' | 'novedades' | 'reservas' | 'notificaciones' | 'reportes';
export type Accion = 'crear' | 'leer' | 'leer_propio' | 'editar' | 'desactivar' | 'aprobar' | 'cancelar' | 'exportar';

// Matriz del cap. 4. Es solo ayuda de interfaz: la seguridad real vive en RLS.
const MATRIZ: Record<Recurso, Partial<Record<Rol, readonly Accion[]>>> = {
  usuarios: {
    admin: ['crear', 'leer', 'editar', 'desactivar'],
    rector: ['leer_propio'], docente: ['leer_propio'], personal: ['leer_propio'], externo: ['leer_propio'],
  },
  espacios: {
    admin: ['crear', 'leer', 'editar', 'desactivar'],
    rector: ['leer'], docente: ['leer'], personal: ['leer'], externo: ['leer'],
  },
  inventario: {
    admin: ['crear', 'leer', 'editar', 'desactivar'],
    rector: ['leer'], docente: ['leer'], personal: ['leer'],
  },
  novedades: {
    admin: ['leer', 'editar'], rector: ['leer'],
    docente: ['crear', 'leer_propio'], personal: ['crear', 'leer_propio'],
  },
  reservas: {
    admin: ['leer', 'aprobar', 'cancelar'], rector: ['leer'],
    docente: ['crear', 'leer_propio', 'cancelar'], personal: ['leer'],
    externo: ['crear', 'leer_propio', 'cancelar'],
  },
  notificaciones: {
    admin: ['leer_propio'], rector: ['leer_propio'], docente: ['leer_propio'],
    personal: ['leer_propio'], externo: ['leer_propio'],
  },
  reportes: { admin: ['leer', 'exportar'], rector: ['leer', 'exportar'] },
};

export function esRol(valor: unknown): valor is Rol {
  return typeof valor === 'string' && (ROLES as readonly string[]).includes(valor);
}

/** 'leer_propio' se cumple tambien si el rol puede 'leer' todo. */
export function puede(rol: Rol | null | undefined, recurso: Recurso, accion: Accion): boolean {
  if (!rol) return false;
  const acciones = MATRIZ[recurso][rol] ?? [];
  if (accion === 'leer_propio') return acciones.includes('leer') || acciones.includes('leer_propio');
  return acciones.includes(accion);
}

type ReglaRuta = { patron: RegExp; recurso: Recurso; accion: Accion };
// De lo mas especifico a lo mas general.
const REGLAS_RUTA: readonly ReglaRuta[] = [
  { patron: /^\/espacios\/nuevo\/?$/, recurso: 'espacios', accion: 'crear' },
  { patron: /^\/espacios\/[^/]+\/editar\/?$/, recurso: 'espacios', accion: 'editar' },
  { patron: /^\/espacios(\/|$)/, recurso: 'espacios', accion: 'leer' },
  { patron: /^\/reservas\/nueva\/?$/, recurso: 'reservas', accion: 'crear' },
  { patron: /^\/reservas(\/|$)/, recurso: 'reservas', accion: 'leer_propio' },
  { patron: /^\/inventario(\/|$)/, recurso: 'inventario', accion: 'leer' },
  { patron: /^\/novedades\/nueva\/?$/, recurso: 'novedades', accion: 'crear' },
  { patron: /^\/novedades(\/|$)/, recurso: 'novedades', accion: 'leer_propio' },
  { patron: /^\/usuarios(\/|$)/, recurso: 'usuarios', accion: 'leer' },
  { patron: /^\/reportes(\/|$)/, recurso: 'reportes', accion: 'leer' },
];

/** Rutas sin regla (dashboard, notificaciones, perfil) son para cualquier usuario autenticado. */
export function rutaPermitida(rol: Rol | null | undefined, pathname: string): boolean {
  if (!rol) return false;
  const regla = REGLAS_RUTA.find((r) => r.patron.test(pathname));
  return regla ? puede(rol, regla.recurso, regla.accion) : true;
}

export type ItemMenu = { href: string; etiqueta: string; etiquetaMovil?: string; icono: string; recurso?: Recurso; accion?: Accion };

export const MENU: readonly ItemMenu[] = [
  { href: '/dashboard', etiqueta: 'Dashboard', etiquetaMovil: 'Inicio', icono: 'dashboard' },
  { href: '/espacios', etiqueta: 'Espacios', icono: 'espacios', recurso: 'espacios', accion: 'leer' },
  { href: '/reservas', etiqueta: 'Reservas', icono: 'reservas', recurso: 'reservas', accion: 'leer_propio' },
  { href: '/inventario', etiqueta: 'Inventario', icono: 'inventario', recurso: 'inventario', accion: 'leer' },
  { href: '/novedades', etiqueta: 'Novedades', icono: 'novedades', recurso: 'novedades', accion: 'leer_propio' },
  { href: '/usuarios', etiqueta: 'Usuarios', icono: 'usuarios', recurso: 'usuarios', accion: 'leer' },
  { href: '/reportes', etiqueta: 'Reportes', icono: 'reportes', recurso: 'reportes', accion: 'leer' },
];

export function menuPara(rol: Rol): ItemMenu[] {
  return MENU.filter((i) => !i.recurso || !i.accion || puede(rol, i.recurso, i.accion));
}
