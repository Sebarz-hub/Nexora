import { createClient } from '@supabase/supabase-js';
import { afterAll, describe, expect, it } from 'vitest';
import { ANON, SERVICE, URL, USUARIOS, como, denegado } from './helpers';

// Requiere `supabase start` + `supabase db reset` (migraciones + seed).
const suite = ANON ? describe : describe.skip;
const nuevoEspacio = { nombre: 'Espacio de prueba RLS', tipo: 'aula', ubicacion: 'Prueba', capacidad: 10, descripcion: '', estado: 'activo' };

suite('RLS por rol', () => {
  afterAll(async () => {
    if (SERVICE) await createClient(URL, SERVICE).from('espacios').delete().eq('nombre', nuevoEspacio.nombre);
  });

  it('admin: lee todos los perfiles y crea espacios', async () => {
    const c = await como('admin');
    expect((await c.from('perfiles').select('id')).data?.length).toBeGreaterThanOrEqual(5);
    expect((await c.from('espacios').insert(nuevoEspacio).select()).error).toBeNull();
    await c.from('espacios').delete().eq('nombre', nuevoEspacio.nombre);
  });

  it('admin: no puede quitarse el último rol de administrador', async () => {
    const c = await como('admin');
    const { data: { user } } = await c.auth.getUser();
    const r = await c.from('perfiles').update({ rol: 'docente' }).eq('id', user!.id).select();
    expect(r.error?.message).toMatch(/último administrador/);
  });

  it('rector: solo lectura global', async () => {
    const c = await como('rector');
    expect((await c.from('espacios').select('id')).data?.length).toBeGreaterThan(0);
    expect((await c.from('inventario_items').select('id')).data?.length).toBeGreaterThan(0);
    expect(denegado(await c.from('espacios').insert(nuevoEspacio).select())).toBe(true);
    expect(denegado(await c.from('espacios').update({ capacidad: 99 }).ilike('nombre', 'Aula 301%').select())).toBe(true);
  });

  it('docente: lee inventario, no gestiona espacios ni ve otros perfiles', async () => {
    const c = await como('docente');
    expect((await c.from('inventario_items').select('id')).data?.length).toBeGreaterThan(0);
    expect(denegado(await c.from('espacios').insert(nuevoEspacio).select())).toBe(true);
    expect((await c.from('perfiles').select('id')).data).toHaveLength(1);
  });

  it('personal: lee inventario pero no lo edita', async () => {
    const c = await como('personal');
    expect((await c.from('inventario_items').select('id')).data?.length).toBeGreaterThan(0);
    expect(denegado(await c.from('inventario_items').update({ cantidad: 0 }).ilike('nombre', 'Silla%').select())).toBe(true);
  });

  it('externo: solo espacios activos, sin inventario, solo su perfil', async () => {
    const c = await como('externo');
    const espacios = (await c.from('espacios').select('nombre, estado')).data ?? [];
    expect(espacios.length).toBeGreaterThan(0);
    expect(espacios.every((e) => e.estado === 'activo')).toBe(true);
    expect(espacios.some((e) => e.nombre.startsWith('Aula 108'))).toBe(false);
    expect((await c.from('inventario_items').select('id')).data ?? []).toHaveLength(0);
    expect((await c.from('perfiles').select('id')).data).toHaveLength(1);
  });

  it('nadie cambia su propio rol (escalada de privilegios)', async () => {
    for (const rol of ['docente', 'personal', 'externo'] as const) {
      const c = await como(rol);
      const { data: { user } } = await c.auth.getUser();
      expect(denegado(await c.from('perfiles').update({ rol: 'admin' }).eq('id', user!.id).select())).toBe(true);
    }
  });

  it('configuracion_sistema: todos leen, solo admin escribe', async () => {
    const docente = await como('docente');
    expect((await docente.from('configuracion_sistema').select('clave')).data?.length).toBeGreaterThan(0);
    expect(denegado(await docente.from('configuracion_sistema').update({ valor: '"06:00"' }).eq('clave', 'hora_apertura').select())).toBe(true);
  });

  it.skipIf(!SERVICE)('notificaciones: cada usuario ve solo las suyas y solo puede marcar leida', async () => {
    const admin = createClient(URL, SERVICE!);
    const { data: perfiles } = await admin.from('perfiles').select('id, correo_contacto');
    const id = (correo: string) => perfiles!.find((p) => p.correo_contacto === correo)!.id;
    await admin.from('notificaciones').delete().eq('tipo', 'prueba_rls');
    await admin.from('notificaciones').insert([
      { usuario_id: id(USUARIOS.docente), tipo: 'prueba_rls', mensaje: 'Para docente' },
      { usuario_id: id(USUARIOS.externo), tipo: 'prueba_rls', mensaje: 'Para externo' },
    ]);
    const docente = await como('docente');
    const mias = (await docente.from('notificaciones').select('mensaje').eq('tipo', 'prueba_rls')).data ?? [];
    expect(mias.map((n) => n.mensaje)).toEqual(['Para docente']);
    expect(denegado(await docente.from('notificaciones').update({ mensaje: 'Hackeado' }).eq('tipo', 'prueba_rls').select())).toBe(true);
    const leida = await docente.from('notificaciones').update({ leida: true }).eq('tipo', 'prueba_rls').select();
    expect(leida.error).toBeNull();
    await admin.from('notificaciones').delete().eq('tipo', 'prueba_rls');
  });
});
