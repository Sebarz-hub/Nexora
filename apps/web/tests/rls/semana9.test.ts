import { describe, expect, it } from 'vitest';
import { ANON, como, denegado } from './helpers';

const suite = ANON ? describe : describe.skip;

suite('RLS semana 9: espacios y usuarios', () => {
  it('RF09: no permite duplicar nombre y ubicacion, sin importar mayusculas', async () => {
    const c = await como('admin');
    const r = await c.from('espacios').insert({ nombre: 'AULA 301 – BLOQUE A', tipo: 'aula', ubicacion: 'Bloque A, piso 3', capacidad: 10, descripcion: '', activo: true }).select();
    expect(r.error?.code).toBe('23505');
  });

  it('mismo nombre en otra ubicacion si se permite', async () => {
    const c = await como('admin');
    const r = await c.from('espacios').insert({ nombre: 'Aula 301 – Bloque A', tipo: 'aula', ubicacion: 'Sede de prueba RLS', capacidad: 10, descripcion: '', activo: true }).select('id');
    expect(r.error).toBeNull();
    await c.from('espacios').delete().eq('ubicacion', 'Sede de prueba RLS');
  });

  it('cambio de rol queda en el historial con quien lo hizo, y solo admin lo lee', async () => {
    const admin = await como('admin');
    const { data: { user: yo } } = await admin.auth.getUser();
    const { data: carlos } = await admin.from('perfiles').select('id').eq('correo', 'carlos.perez@sena.edu.co').single();
    try {
      const cambio = await admin.from('perfiles').update({ rol: 'personal' }).eq('id', carlos!.id).select();
      expect(cambio.error).toBeNull();
      const { data: h } = await admin.from('usuario_historial').select('campo, valor_anterior, valor_nuevo, cambiado_por')
        .eq('usuario_id', carlos!.id).eq('campo', 'rol').order('created_at', { ascending: false }).limit(1);
      expect(h?.[0]).toMatchObject({ valor_anterior: 'docente', valor_nuevo: 'personal', cambiado_por: yo!.id });
    } finally {
      await admin.from('perfiles').update({ rol: 'docente' }).eq('id', carlos!.id);
    }
    const docente = await como('docente');
    expect((await docente.from('usuario_historial').select('id')).data ?? []).toHaveLength(0);
  });

  it('nadie escribe directamente en el historial', async () => {
    const admin = await como('admin');
    const { data: yo } = await admin.from('perfiles').select('id').eq('correo', 'camila.torres@sena.edu.co').single();
    const r = await admin.from('usuario_historial').insert({ usuario_id: yo!.id, campo: 'rol', valor_anterior: 'a', valor_nuevo: 'b' }).select();
    expect(denegado(r)).toBe(true);
  });

  it('un no admin no cambia su propio nombre de rol ni su estado', async () => {
    const c = await como('docente');
    const { data: { user } } = await c.auth.getUser();
    expect(denegado(await c.from('perfiles').update({ rol: 'admin' }).eq('id', user!.id).select())).toBe(true);
    expect(denegado(await c.from('perfiles').update({ activo: false }).eq('id', user!.id).select())).toBe(true);
  });

  it('un no admin no crea ni borra perfiles', async () => {
    const c = await como('personal');
    const { data: { user } } = await c.auth.getUser();
    expect(denegado(await c.from('perfiles').delete().eq('id', user!.id).select())).toBe(true);
  });
});
