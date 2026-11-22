// apps/web/lib/validations/inventario.ts
// Esquema Zod para formularios de inventario (RF14–RF20).

import { z } from "zod";

export const esquemaInventarioItem = z.object({
  espacio_id: z.string().uuid("Identificador de espacio inválido."),
  nombre: z.string().min(2, "El nombre es obligatorio.").max(120),
  descripcion: z.string().max(500).optional().or(z.literal("")),
  categoria: z.string().min(2, "La categoría es obligatoria.").max(60),
  cantidad: z.coerce
    .number({ invalid_type_error: "La cantidad debe ser un número." })
    .int("Debe ser un número entero.")
    .nonnegative("No puede ser negativa."),
});

export type InventarioItemFormValues = z.infer<typeof esquemaInventarioItem>;