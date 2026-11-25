'use client';

import { Loader2 } from 'lucide-react';
import { Campo, estiloCampo } from '@/components/ui/campo';
import { useFormulario } from '@/hooks/use-formulario';
import { actualizarUsuarioSchema } from '@/lib/validations/usuario';
import { actualizarUsuario } from '../actions';

export function UsuarioEditarForm({ usuario }: { usuario: { id: string; nombre_completo: string; organizacion: string | null; correo: string | null } }) {
  const { estado, onSubmit, pendiente, errorDe } = useFormulario(actualizarUsuario, actualizarUsuarioSchema);
  const inv = (c: string) => ({ 'aria-invalid': errorDe(c) ? true : undefined, 'aria-describedby': errorDe(c) ? `${c}-error` : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-xl space-y-4">
      <input type="hidden" name="id" value={usuario.id} />
      <Campo id="nombre_completo" etiqueta="Nombre completo" error={errorDe('nombre_completo')}>
        <input id="nombre_completo" name="nombre_completo" defaultValue={usuario.nombre_completo} className={estiloCampo} {...inv('nombre_completo')} />
      </Campo>
      <Campo id="correo" etiqueta="Correo" ayuda="El correo no se edita desde aquí.">
        <input id="correo" value={usuario.correo ?? ''} readOnly className={`${estiloCampo} bg-nexora-cloud`} />
      </Campo>
      <Campo id="organizacion" etiqueta="Organización" error={errorDe('organizacion')}>
        <input id="organizacion" name="organizacion" defaultValue={usuario.organizacion ?? ''} className={estiloCampo} {...inv('organizacion')} />
      </Campo>
      {estado.error && <p role="alert" className="text-sm text-red-600">{estado.error}</p>}
      {estado.ok && <p role="status" className="text-sm text-teal-700">{estado.ok}</p>}
      <button type="submit" disabled={pendiente}
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-nexora-blue px-4 font-medium text-white disabled:opacity-60 md:w-auto">
        {pendiente && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        Guardar cambios
      </button>
    </form>
  );
}
