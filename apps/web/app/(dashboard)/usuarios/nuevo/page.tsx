import { UsuarioNuevoForm } from './usuario-nuevo-form';

export const metadata = { title: 'Nuevo usuario · NEXORA' };

export default function NuevoUsuario() {
  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-bold">Nuevo usuario</h1>
      <p className="text-sm text-nexora-slate">Se envía una invitación al correo para que la persona defina su contraseña.</p>
      <UsuarioNuevoForm />
    </div>
  );
}
