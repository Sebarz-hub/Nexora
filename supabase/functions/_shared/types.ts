// supabase/functions/_shared/types.ts
// Tipos compartidos por las Edge Functions.

export type EstadoReserva =
  | "pendiente"
  | "confirmada"
  | "cancelada"
  | "finalizada"
  | "rechazada";

export type RolUsuario = "admin" | "docente" | "rector" | "externo";

export interface ReservaInput {
  espacio_id: string;
  fecha_inicio: string; // ISO 8601
  fecha_fin: string;    // ISO 8601
  motivo?: string;
  comprobante_codigo?: string;
}

export interface ReservaRow {
  id: string;
  espacio_id: string;
  usuario_id: string;
  fecha_inicio: string;
  fecha_fin: string;
  estado: EstadoReserva;
  motivo: string | null;
  es_externa: boolean;
  comprobante_codigo: string;
}