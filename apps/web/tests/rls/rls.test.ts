import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { afterAll, describe, expect, it } from 'vitest';

// Requiere `supabase start` + `supabase db reset` (aplica migraciones y seed).
// Variables: SUPABASE_URL (opcional), SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (opcional, solo pruebas).
const URL = process.env.SUPABASE_URL ?? 'http://127.0.0.1:54321';
const ANON = process.env.SUPABASE_ANON_KEY;
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;
const CLAVE = 'Nexora-dev-2026!';
const USUARIOS = {
  admin: 'camila.torres@sena.edu.co',
  rector: 'laura.gomez@sena.edu.co',
  docente: 'carlos.perez@sena.edu.co',
  personal: 'julian.ortiz@sena.edu.co',
  externo: 'contacto@fundacioneducar.example',
} as const;

const suite = ANON ? describe : describe.skip;
const cache = new Map<string, SupabaseClient>();

async function como(rol: keyof typeof USUARIOS) {
  if (cache.has(rol)) return cache.get(rol)!;
  const c = createClient(URL, ANON!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await c.auth.signInWithPassword({ email: USUARIOS[rol], password: CLAVE });
  if (error) throw new Error(`No se pudo iniciar sesión como ${rol}: ${error.message}`);
  cache.set(rol, c);
  return c;
}
// Una escritura denegada por RLS devuelve error o 0 filas afectadas.
const denegado = (r: { error: unknown; data: unknown }) => r.error != null || (Array.isArray(r.data) && r.data.length === 0);
const nuevoEspacio = { nombre: 'Espacio de prueba RLS', tipo: 'aula', ubicacion: 'Prueba', capacidad: 10, descripcion: '', activo: true };

suite('RLS por rol', () => {
  afterAll(async () => {
    if (SERVICE) await createClient(URL, SERVICE).from('espacios').delete().eq('nombre', nuevoEspacio.nombre);
  });

  it('admin: lee todos los perfiles y crea espacios', async () => {
    const c = await como('admin');
    const perfiles = await c.from('perfiles').select('id');
    expect(perfiles.data?.length).toBeGreaterThanOrEqual(5);
    const ins = await c.from('espacios').insert(nuevoEspacio).select();
    expect(ins.error).toBeNull();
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
    expect(denegado(await c.from('inventario_items').update({ cantidad_actual: 0 }).ilike('nombre', 'Silla%').select())).toBe(true);
  });

  it('externo: solo espacios activos, sin inventario, solo su perfil', async () => {
    const c = await como('externo');
    const espacios = (await c.from('espacios').select('nombre, activo')).data ?? [];
    expect(espacios.length).toBeGreaterThan(0);
    expect(espacios.every((e) => e.activo)).toBe(true);
    expect(espacios.some((e) => e.nombre.startsWith('Aula 108'))).toBe(false);
    expect((await c.from('inventario_items').select('id')).data ?? []).toHaveLength(0);
    expect((await c.from('perfiles').select('id')).data).toHaveLength(1);
  });

  it('nadie cambia su propio rol (escalada de privilegios)', async () => {
    for (const rol of ['docente', 'personal', 'externo'] as const) {
      const c = await como(rol);
      const { data: { user } } = await c.auth.getUser();
      const r = await c.from('perfiles').update({ rol: 'admin' }).eq('id', user!.id).select();
      expect(denegado(r)).toBe(true);
    }
  });

  it('configuracion_sistema: todos leen, solo admin escribe', async () => {
    expect((await (await como('docente')).from('configuracion_sistema').select('clave')).data?.length).toBeGreaterThanOrEqual(6);
    const w = await (await como('docente')).from('configuracion_sistema').update({ valor: '"06:00"' }).eq('clave', 'hora_apertura').select();
    expect(denegado(w)).toBe(true);
  });

  it.skipIf(!SERVICE)('notificaciones: cada usuario ve solo las suyas y solo puede marcar leida', async () => {
    const admin = createClient(URL, SERVICE!);
    const { data: perfiles } = await admin.from('perfiles').select('id, correo');
    const id = (correo: string) => perfiles!.find((p) => p.correo === correo)!.id;
    await admin.from('notificaciones').delete().eq('tipo', 'prueba_rls');
    await admin.from('notificaciones').insert([
      { usuario_id: id(USUARIOS.docente), tipo: 'prueba_rls', titulo: 'Para docente' },
      { usuario_id: id(USUARIOS.externo), tipo: 'prueba_rls', titulo: 'Para externo' },
    ]);
    const mias = (await (await como('docente')).from('notificaciones').select('titulo').eq('tipo', 'prueba_rls')).data ?? [];
    expect(mias.map((n) => n.titulo)).toEqual(['Para docente']);
    const edit = await (await como('docente')).from('notificaciones').update({ titulo: 'Hackeado' }).eq('tipo', 'prueba_rls').select();
    expect(denegado(edit)).toBe(true);
    await admin.from('notificaciones').delete().eq('tipo', 'prueba_rls');
  });
});
