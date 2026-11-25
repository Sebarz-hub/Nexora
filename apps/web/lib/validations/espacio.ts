import { z } from 'zod';
import { ESTADOS_ESPACIO, TIPOS_ESPACIO } from '@/lib/tipos';

export const espacioSchema = z.object({
  nombre: z.string().trim().min(3, 'El nombre debe tener al menos 3 caracteres.').max(120, 'El nombre es demasiado largo.'),
  tipo: z.enum(TIPOS_ESPACIO, { errorMap: () => ({ message: 'Elige un tipo de espacio.' }) }),
  ubicacion: z.string().trim().min(2, 'Escribe la ubicación.').max(160, 'La ubicación es demasiado larga.'),
  capacidad: z.coerce.number({ invalid_type_error: 'Escribe un número.' }).int('Debe ser un número entero.')
    .min(1, 'La capacidad debe ser mayor que 0.').max(2000, 'La capacidad máxima es 2000.'),
  descripcion: z.string().trim().max(1000, 'Máximo 1000 caracteres.').optional().default(''),
  estado: z.enum(ESTADOS_ESPACIO, { errorMap: () => ({ message: 'Elige un estado.' }) }),
});
export type EspacioInput = z.infer<typeof espacioSchema>;

export const idSchema = z.string().uuid();
