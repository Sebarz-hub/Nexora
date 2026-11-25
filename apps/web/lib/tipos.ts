import type { Rol } from './permisos';

export const TIPOS_ESPACIO = ['aula', 'laboratorio', 'sala_computo', 'auditorio', 'sala_reuniones'] as const;
export type TipoEspacio = (typeof TIPOS_ESPACIO)[number];

export const ETIQUETA_TIPO: Record<string, string> = {
  aula: 'Aula', laboratorio: 'Laboratorio', sala_computo: 'Sala de cómputo', auditorio: 'Auditorio', sala_reuniones: 'Sala de reuniones',
  sala_informatica: 'Sala de informática', otro: 'Otro', // valores que ya existian en la BD
};
export const ETIQUETA_ROL: Record<Rol, string> = {
  admin: 'Administrador', rector: 'Rector', docente: 'Docente', personal: 'Personal de apoyo', externo: 'Externo',
};
export const ETIQUETA_ESTADO_ITEM: Record<string, { texto: string; tono: 'exito' | 'aviso' | 'error' }> = {
  disponible: { texto: 'Disponible', tono: 'exito' },
  en_reparacion: { texto: 'En reparación', tono: 'aviso' },
  faltante: { texto: 'Faltante', tono: 'aviso' },
  danado: { texto: 'Dañado', tono: 'error' },
};
export const ESTADOS_ESPACIO = ['activo', 'inactivo', 'en_mantenimiento'] as const;
export type EstadoEspacio = (typeof ESTADOS_ESPACIO)[number];
export const ETIQUETA_ESTADO_ESPACIO: Record<EstadoEspacio, { texto: string; tono: 'exito' | 'neutro' | 'aviso' }> = {
  activo: { texto: 'Activo', tono: 'exito' },
  inactivo: { texto: 'Inactivo', tono: 'neutro' },
  en_mantenimiento: { texto: 'En mantenimiento', tono: 'aviso' },
};
export const DOMINIO_INSTITUCIONAL = '@sena.edu.co'; // C-10; los externos usan su propio correo
