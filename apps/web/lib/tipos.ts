import type { Rol } from './permisos';

export const TIPOS_ESPACIO = ['aula', 'laboratorio', 'sala_computo', 'auditorio', 'sala_reuniones'] as const;
export type TipoEspacio = (typeof TIPOS_ESPACIO)[number];

export const ETIQUETA_TIPO: Record<TipoEspacio, string> = {
  aula: 'Aula', laboratorio: 'Laboratorio', sala_computo: 'Sala de cómputo', auditorio: 'Auditorio', sala_reuniones: 'Sala de reuniones',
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
export const DOMINIO_INSTITUCIONAL = '@sena.edu.co'; // C-10; los externos usan su propio correo
