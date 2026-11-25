'use client';

import { Loader2 } from 'lucide-react';
import { Campo, estiloCampo } from '@/components/ui/campo';
import { useFormulario } from '@/hooks/use-formulario';
import { ROLES } from '@/lib/permisos';
import { ETIQUETA_ROL } from '@/lib/tipos';
import { nuevoUsuarioSchema } from '@/lib/validations/usuario';
import { crearUsuario } from '../actions';

export function UsuarioNuevoForm() {
  const { estado, onSubmit, pendiente, errorDe } = useFormulario(crearUsuario, nuevoUsuarioSchema);
  const inv = (c: string) => ({ 'aria-invalid': errorDe(c) ? true : undefined, 'aria-describedby': errorDe(c) ? `${c}-error` : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-xl space-y-4 rounded-xl border border-nexora-slate/20 bg-white p-4 md:p-6">
      <Campo id="nombre_completo" etiqueta="Nombre completo" error={errorDe('nombre_completo')}>
        <input id="nombre_completo" name="nombre_completo" autoComplete="off" className={estiloCampo} {...inv('nombre_completo')} />
      </Campo>
      <Campo id="correo" etiqueta="Correo" error={errorDe('correo')} ayuda="Internos: @sena.edu.co. Externos: su propio correo.">
        <input id="correo" name="correo" type="email" autoComplete="off" className={estiloCampo} {...inv('correo')} />
      </Campo>
      <Campo id="rol" etiqueta="Rol" error={errorDe('rol')}>
        <select id="rol" name="rol" defaultValue="" className={estiloCampo} {...inv('rol')}>
          <option value="" disabled>Selecciona un rol</option>
          {ROLES.map((r) => <option key={r} value={r}>{ETIQUETA_ROL[r]}</option>)}
        </select>
      </Campo>
      <Campo id="organizacion" etiqueta="Organización (solo externos)" error={errorDe('organizacion')}>
        <input id="organizacion" name="organizacion" autoComplete="off" className={estiloCampo} {...inv('organizacion')} />
      </Campo>
      {estado.error && <p role="alert" className="text-sm text-red-600">{estado.error}</p>}
      <button type="submit" disabled={pendiente}
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-nexora-blue px-4 font-medium text-white disabled:opacity-60 md:w-auto">
        {pendiente && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        Crear e invitar
      </button>
    </form>
  );
}
