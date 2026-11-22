// apps/web/lib/validations/reservas.ts
// Esquemas Zod para reservas. Mensajes en español (RNF18).

import { z } from "zod";

/** Valida una fecha ISO 8601. */
const fechaISO = z
  .string()
  .min(1, "La fecha es obligatoria.")
  .refine((v) => !Number.isNaN(new Date(v).getTime()), {
    message: "Formato de fecha inválido.",
  });

export const esquemaReserva = z
  .object({
    espacio_id: z
      .string()
      .uuid("El identificador del espacio no es válido."),
    fecha_inicio: fechaISO,
    fecha_fin: fechaISO,
    motivo: z
      .string()
      .max(500, "El motivo no puede superar los 500 caracteres.")
      .optional(),
  })
  .refine((v) => new Date(v.fecha_fin) > new Date(v.fecha_inicio), {
    path: ["fecha_fin"],
    message: "La fecha de fin debe ser posterior a la fecha de inicio.",
  });

export type ReservaFormValues = z.infer<typeof esquemaReserva>;