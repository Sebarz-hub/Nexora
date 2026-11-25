import { describe, expect, it } from 'vitest';
import { menuPara, puede, rutaPermitida, ROLES } from './permisos';

describe('puede', () => {
  it('solo admin gestiona usuarios y espacios', () => {
    for (const rol of ROLES) {
      expect(puede(rol, 'usuarios', 'editar')).toBe(rol === 'admin');
      expect(puede(rol, 'espacios', 'crear')).toBe(rol === 'admin');
    }
  });
  it('rector es de solo lectura y ve reportes', () => {
    expect(puede('rector', 'reportes', 'exportar')).toBe(true);
    expect(puede('rector', 'reservas', 'crear')).toBe(false);
    expect(puede('rector', 'inventario', 'editar')).toBe(false);
  });
  it('externo no ve inventario ni novedades ni reportes', () => {
    expect(puede('externo', 'inventario', 'leer')).toBe(false);
    expect(puede('externo', 'novedades', 'leer_propio')).toBe(false);
    expect(puede('externo', 'reportes', 'leer')).toBe(false);
  });
  it('rol nulo no puede nada', () => expect(puede(null, 'espacios', 'leer')).toBe(false));
});

describe('rutaPermitida', () => {
  it('protege rutas de admin', () => {
    expect(rutaPermitida('docente', '/usuarios')).toBe(false);
    expect(rutaPermitida('docente', '/espacios/nuevo')).toBe(false);
    expect(rutaPermitida('docente', '/espacios/abc/editar')).toBe(false);
    expect(rutaPermitida('admin', '/espacios/abc/editar')).toBe(true);
  });
  it('reserva nueva: docente, externo y admin; no personal ni rector', () => {
    expect(rutaPermitida('docente', '/reservas/nueva')).toBe(true);
    expect(rutaPermitida('externo', '/reservas/nueva')).toBe(true);
    expect(rutaPermitida('personal', '/reservas/nueva')).toBe(false);
    expect(rutaPermitida('rector', '/reservas/nueva')).toBe(false);
  });
  it('novedades nueva: solo docente y personal', () => {
    expect(rutaPermitida('personal', '/novedades/nueva')).toBe(true);
    expect(rutaPermitida('admin', '/novedades/nueva')).toBe(false);
  });
  it('rutas comunes para cualquier rol', () => {
    for (const rol of ROLES) {
      expect(rutaPermitida(rol, '/dashboard')).toBe(true);
      expect(rutaPermitida(rol, '/perfil')).toBe(true);
    }
  });
});

describe('menuPara', () => {
  it('cada rol ve solo su menu', () => {
    const h = (r: Parameters<typeof menuPara>[0]) => menuPara(r).map((i) => i.href);
    expect(h('admin')).toEqual(['/dashboard', '/espacios', '/reservas', '/inventario', '/novedades', '/usuarios', '/reportes']);
    expect(h('rector')).toEqual(['/dashboard', '/espacios', '/reservas', '/inventario', '/novedades', '/reportes']);
    expect(h('docente')).toEqual(['/dashboard', '/espacios', '/reservas', '/inventario', '/novedades']);
    expect(h('personal')).toEqual(['/dashboard', '/espacios', '/reservas', '/inventario', '/novedades']);
    expect(h('externo')).toEqual(['/dashboard', '/espacios', '/reservas']);
  });
});
