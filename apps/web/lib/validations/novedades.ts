// apps/web/lib/validations/novedades.ts
// Esquema Zod para el reporte de novedades (RF19).

import { z } from "zod";

export const esquemaNovedad = z.object({
  reserva_id: z.string().uuid().optional().or(z.literal("")),
  espacio_id: z.string().uuid("Espacio inválido."),
  item_id: z.string().uuid().optional().or(z.literal("")),
  tipo_novedad: z.enum(["dano", "faltante", "sobrante", "inconsistencia"]),
  descripcion: z
    .string()
    .min(10, "Describe la novedad con al menos 10 caracteres.")
    .max(1000, "Máximo 1000 caracteres."),
});

export type NovedadFormValues = z.infer<typeof esquemaNovedad>;