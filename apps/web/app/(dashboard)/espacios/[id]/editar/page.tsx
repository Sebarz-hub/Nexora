import { notFound } from 'next/navigation';
import { contextoActual } from '@/lib/auth';
import { idSchema } from '@/lib/validations/espacio';
import { EspacioForm } from '../../espacio-form';

export default async function EditarEspacio({ params }: { params: { id: string } }) {
  const { supabase } = await contextoActual();
  if (!idSchema.safeParse(params.id).success) notFound();
  const { data: espacio } = await supabase.from('espacios').select('id, nombre, tipo, ubicacion, capacidad, descripcion, activo').eq('id', params.id).maybeSingle();
  if (!espacio) notFound();
  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-bold">Editar espacio</h1>
      <EspacioForm espacio={espacio} />
    </div>
  );
}
