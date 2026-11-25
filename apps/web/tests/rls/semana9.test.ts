import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';
import { ANON, SERVICE, URL, USUARIOS, como, denegado } from './helpers';

const suite = ANON ? describe : describe.skip;
const idDe = async (c: SupabaseClient, correo: string) =>
  (await c.from('perfiles').select('id').eq('correo_contacto', correo).single()).data!.id as string;

suite('RLS semana 9: espacios, usuarios y reservas', () => {
  it('RF09: no permite duplicar nombre y ubicacion, sin importar mayusculas', async () => {
    const c = await como('admin');
    const r = await c.from('espacios').insert({ nombre: 'AULA 301 – BLOQUE A', tipo: 'aula', ubicacion: 'Bloque A, piso 3', capacidad: 10, descripcion: '', estado: 'activo' }).select();
    expect(r.error?.code).toBe('23505');
  });

  it('mismo nombre en otra ubicacion si se permite', async () => {
    const c = await como('admin');
    const r = await c.from('espacios').insert({ nombre: 'Aula 301 – Bloque A', tipo: 'aula', ubicacion: 'Sede de prueba RLS', capacidad: 10, descripcion: '', estado: 'activo' }).select('id');
    expect(r.error).toBeNull();
    await c.from('espacios').delete().eq('ubicacion', 'Sede de prueba RLS');
  });

  it('cambio de rol queda en el historial con quien lo hizo, y solo admin lo lee', async () => {
    const admin = await como('admin');
    const yo = await idDe(admin, USUARIOS.admin);
    const carlos = await idDe(admin, USUARIOS.docente);
    try {
      expect((await admin.from('perfiles').update({ rol: 'personal' }).eq('id', carlos).select()).error).toBeNull();
      const { data: h } = await admin.from('usuario_historial').select('campo, valor_anterior, valor_nuevo, cambiado_por')
        .eq('usuario_id', carlos).eq('campo', 'rol').order('created_at', { ascending: false }).limit(1);
      expect(h?.[0]).toMatchObject({ valor_anterior: 'docente', valor_nuevo: 'personal', cambiado_por: yo });
    } finally {
      await admin.from('perfiles').update({ rol: 'docente' }).eq('id', carlos);
    }
    const docente = await como('docente');
    expect((await docente.from('usuario_historial').select('id')).data ?? []).toHaveLength(0);
  });

  it('nadie escribe directamente en el historial', async () => {
    const admin = await como('admin');
    const yo = await idDe(admin, USUARIOS.admin);
    const r = await admin.from('usuario_historial').insert({ usuario_id: yo, campo: 'rol', valor_anterior: 'a', valor_nuevo: 'b' }).select();
    expect(denegado(r)).toBe(true);
  });

  it('un no admin no cambia su propio rol ni su estado', async () => {
    const c = await como('docente');
    const { data: { user } } = await c.auth.getUser();
    expect(denegado(await c.from('perfiles').update({ rol: 'admin' }).eq('id', user!.id).select())).toBe(true);
    expect(denegado(await c.from('perfiles').update({ activo: false }).eq('id', user!.id).select())).toBe(true);
  });

  it('un no admin no borra perfiles', async () => {
    const c = await como('personal');
    const { data: { user } } = await c.auth.getUser();
    expect(denegado(await c.from('perfiles').delete().eq('id', user!.id).select())).toBe(true);
  });

  it.skipIf(!SERVICE)('RN3: la BD rechaza solapes, acepta contiguas y permite re-reservar tras cancelar', async () => {
    const s = createClient(URL, SERVICE!);
    const { data: esp } = await s.from('espacios').select('id').ilike('nombre', 'Aula 301%').single();
    const carlos = await idDe(s, USUARIOS.docente);
    const r1 = { espacio_id: esp!.id, usuario_id: carlos, estado: 'confirmada', motivo: 'prueba RLS',
      fecha_inicio: '2030-01-10T14:00:00Z', fecha_fin: '2030-01-10T16:00:00Z', comprobante_codigo: 'TEST-RLS-1' };
    try {
      expect((await s.from('reservas').insert(r1)).error).toBeNull();
      const solapada = await s.from('reservas').insert({ ...r1, fecha_inicio: '2030-01-10T15:00:00Z', fecha_fin: '2030-01-10T17:00:00Z', comprobante_codigo: 'TEST-RLS-2' });
      expect(solapada.error?.code).toBe('23P01');
      const contigua = await s.from('reservas').insert({ ...r1, fecha_inicio: '2030-01-10T16:00:00Z', fecha_fin: '2030-01-10T18:00:00Z', comprobante_codigo: 'TEST-RLS-3' });
      expect(contigua.error).toBeNull();
      await s.from('reservas').update({ estado: 'cancelada' }).eq('comprobante_codigo', 'TEST-RLS-1');
      expect((await s.from('reservas').insert({ ...r1, comprobante_codigo: 'TEST-RLS-4' })).error).toBeNull();
    } finally {
      await s.from('reservas').delete().like('comprobante_codigo', 'TEST-RLS-%');
    }
  });
});
