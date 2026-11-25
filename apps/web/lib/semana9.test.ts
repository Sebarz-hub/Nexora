import { describe, expect, it } from 'vitest';
import { espacioSchema } from './validations/espacio';
import { nuevoUsuarioSchema } from './validations/usuario';
import { formatearFecha, formatearHora, parseRango } from './fechas';

const espacioOk = { nombre: 'Aula 401', tipo: 'aula', ubicacion: 'Bloque A, piso 4', capacidad: '30', descripcion: '', estado: 'activo' };

describe('espacioSchema', () => {
  it('acepta datos validos y convierte la capacidad', () => {
    const r = espacioSchema.parse(espacioOk);
    expect(r.capacidad).toBe(30);
    expect(r.estado).toBe('activo');
  });
  it('acepta en_mantenimiento y rechaza estados fuera del catalogo', () => {
    expect(espacioSchema.safeParse({ ...espacioOk, estado: 'en_mantenimiento' }).success).toBe(true);
    expect(espacioSchema.safeParse({ ...espacioOk, estado: 'cerrado' }).success).toBe(false);
  });
  it('rechaza capacidad 0, decimales y tipo invalido', () => {
    expect(espacioSchema.safeParse({ ...espacioOk, capacidad: '0' }).success).toBe(false);
    expect(espacioSchema.safeParse({ ...espacioOk, capacidad: '2.5' }).success).toBe(false);
    expect(espacioSchema.safeParse({ ...espacioOk, tipo: 'gimnasio' }).success).toBe(false);
  });
  it('recorta espacios y exige nombre', () => {
    expect(espacioSchema.parse({ ...espacioOk, nombre: '  Aula 402  ' }).nombre).toBe('Aula 402');
    expect(espacioSchema.safeParse({ ...espacioOk, nombre: ' ab ' }).success).toBe(false);
  });
});

describe('nuevoUsuarioSchema', () => {
  const base = { nombre_completo: 'Ana Ruiz', organizacion: '' };
  it('internos exigen correo institucional', () => {
    expect(nuevoUsuarioSchema.safeParse({ ...base, correo: 'ana@gmail.com', rol: 'docente' }).success).toBe(false);
    expect(nuevoUsuarioSchema.safeParse({ ...base, correo: 'ANA@sena.edu.co', rol: 'docente' }).success).toBe(true);
  });
  it('externos exigen organizacion y aceptan otro dominio', () => {
    expect(nuevoUsuarioSchema.safeParse({ ...base, correo: 'x@fund.org', rol: 'externo' }).success).toBe(false);
    expect(nuevoUsuarioSchema.safeParse({ ...base, correo: 'x@fund.org', rol: 'externo', organizacion: 'Fundación' }).success).toBe(true);
  });
  it('rechaza roles fuera del catalogo (estudiante)', () => {
    expect(nuevoUsuarioSchema.safeParse({ ...base, correo: 'a@sena.edu.co', rol: 'estudiante' }).success).toBe(false);
  });
});

describe('fechas (America/Bogota)', () => {
  const r = parseRango('["2026-11-20 13:00:00+00","2026-11-20 15:00:00+00")')!;
  it('parsea tstzrange de PostgREST', () => {
    expect(r.inicio.toISOString()).toBe('2026-11-20T13:00:00.000Z');
    expect(r.fin.toISOString()).toBe('2026-11-20T15:00:00.000Z');
  });
  it('formatea en hora de Bogota, 24 h', () => {
    expect(formatearHora(r.inicio)).toBe('08:00');
    expect(formatearHora(r.fin)).toBe('10:00');
    expect(formatearFecha(r.inicio)).toBe('Viernes, 20 de noviembre de 2026');
  });
  it('devuelve null si no es un rango', () => expect(parseRango('basura')).toBeNull());
});
