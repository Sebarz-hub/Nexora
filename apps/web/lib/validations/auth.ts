import { z } from 'zod';

export const loginSchema = z.object({
  correo: z.string({ required_error: 'Escribe tu correo.' }).trim().toLowerCase().email('Escribe un correo válido.'),
  // Sin reglas de complejidad aqui: no revelar la politica de contrasenas en el login.
  contrasena: z.string({ required_error: 'Escribe tu contraseña.' }).min(1, 'Escribe tu contraseña.').max(200),
});
export type LoginInput = z.infer<typeof loginSchema>;
