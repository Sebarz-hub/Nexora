// apps/web/lib/validations/espacios.ts
// Esquema Zod para formularios de espacio.

import { z } from "zod";

export const esquemaEspacio = z.object({
  nombre: z.string().min(2, "El nombre es obligatorio.").max(120),
  ubicacion: z.string().min(2, "La ubicación es obligatoria.").max(200),
  capacidad: z.coerce
    .number({ invalid_type_error: "La capacidad debe ser un número." })
    .int("Debe ser un número entero.")
    .positive("Debe ser mayor a cero."),
  tipo: z.enum([
    "aula",
    "laboratorio",
    "auditorio",
    "sala_informatica",
    "sala_reuniones",
    "otro",
  ]),
  descripcion: z.string().max(500).optional().or(z.literal("")),
});

export type EspacioFormValues = z.infer<typeof esquemaEspacio>;