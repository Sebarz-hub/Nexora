import { EspacioForm } from '../espacio-form';

export const metadata = { title: 'Nuevo espacio · NEXORA' };

export default function NuevoEspacio() {
  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-bold">Nuevo espacio</h1>
      <EspacioForm />
    </div>
  );
}
