// apps/web/lib/validations/usuarios.ts
// Esquema Zod para formularios de usuario.

import { z } from "zod";

export const esquemaUsuario = z.object({
  nombre_completo: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres.")
    .max(120),
  documento: z
    .string()
    .min(5, "Documento inválido.")
    .max(20, "Documento demasiado largo."),
  correo_contacto: z
    .string()
    .email("Correo electrónico inválido.")
    .optional()
    .or(z.literal("")),
  telefono: z
    .string()
    .min(7, "Teléfono inválido.")
    .max(20)
    .optional()
    .or(z.literal("")),
  rol: z.enum(["admin", "docente", "rector", "externo"]),
});

export type UsuarioFormValues = z.infer<typeof esquemaUsuario>;