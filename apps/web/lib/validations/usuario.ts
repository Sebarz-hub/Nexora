import { z } from 'zod';
import { ROLES } from '@/lib/permisos';
import { DOMINIO_INSTITUCIONAL } from '@/lib/tipos';

const nombre = z.string().trim().min(3, 'Escribe el nombre completo.').max(120, 'El nombre es demasiado largo.');
const organizacion = z.string().trim().max(160, 'Máximo 160 caracteres.').optional().default('');
const rol = z.enum(ROLES, { errorMap: () => ({ message: 'Elige un rol.' }) });

export const nuevoUsuarioSchema = z
  .object({
    correo: z.string().trim().toLowerCase().email('Escribe un correo válido.'),
    nombre_completo: nombre,
    rol,
    organizacion,
  })
  .superRefine((d, ctx) => {
    if (d.rol === 'externo' && !d.organizacion) {
      ctx.addIssue({ code: 'custom', path: ['organizacion'], message: 'Escribe la organización del usuario externo.' });
    }
    if (d.rol !== 'externo' && !d.correo.endsWith(DOMINIO_INSTITUCIONAL)) {
      ctx.addIssue({ code: 'custom', path: ['correo'], message: `Los usuarios internos usan correo ${DOMINIO_INSTITUCIONAL}.` });
    }
  });

export const actualizarUsuarioSchema = z.object({ id: z.string().uuid(), nombre_completo: nombre, organizacion });
export const cambioRolSchema = z.object({ usuario_id: z.string().uuid(), rol });
export const estadoUsuarioSchema = z.object({ usuario_id: z.string().uuid(), activo: z.boolean() });
