import type { ZodError } from 'zod';

export type EstadoForm = { error?: string; ok?: string; errores?: Record<string, string> };

export function porCampo(e: ZodError): Record<string, string> {
  const salida: Record<string, string> = {};
  for (const i of e.issues) {
    const k = String(i.path[0] ?? '_');
    if (!(k in salida)) salida[k] = i.message;
  }
  return salida;
}
