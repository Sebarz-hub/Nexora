'use client';

import { Loader2 } from 'lucide-react';
import { Campo, estiloCampo } from '@/components/ui/campo';
import { useFormulario } from '@/hooks/use-formulario';
import { ESTADOS_ESPACIO, ETIQUETA_ESTADO_ESPACIO, ETIQUETA_TIPO, TIPOS_ESPACIO } from '@/lib/tipos';
import { espacioSchema } from '@/lib/validations/espacio';
import { guardarEspacio } from './actions';

type Espacio = { id: string; nombre: string; tipo: string; ubicacion: string; capacidad: number; descripcion: string | null; estado: string };

export function EspacioForm({ espacio }: { espacio?: Espacio }) {
  const { estado, onSubmit, pendiente, errorDe } = useFormulario(guardarEspacio, espacioSchema);
  const inv = (c: string) => ({ 'aria-invalid': errorDe(c) ? true : undefined, 'aria-describedby': errorDe(c) ? `${c}-error` : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-xl space-y-4 rounded-xl border border-nexora-slate/20 bg-white p-4 md:p-6">
      {espacio && <input type="hidden" name="id" value={espacio.id} />}
      <Campo id="nombre" etiqueta="Nombre" error={errorDe('nombre')}>
        <input id="nombre" name="nombre" defaultValue={espacio?.nombre} className={estiloCampo} {...inv('nombre')} />
      </Campo>
      <Campo id="tipo" etiqueta="Tipo" error={errorDe('tipo')}>
        <select id="tipo" name="tipo" defaultValue={espacio?.tipo ?? ''} className={estiloCampo} {...inv('tipo')}>
          <option value="" disabled>Selecciona un tipo</option>
          {TIPOS_ESPACIO.map((t) => <option key={t} value={t}>{ETIQUETA_TIPO[t]}</option>)}
        </select>
      </Campo>
      <Campo id="ubicacion" etiqueta="Ubicación" error={errorDe('ubicacion')}>
        <input id="ubicacion" name="ubicacion" defaultValue={espacio?.ubicacion} className={estiloCampo} {...inv('ubicacion')} />
      </Campo>
      <Campo id="capacidad" etiqueta="Capacidad (personas)" error={errorDe('capacidad')}>
        <input id="capacidad" name="capacidad" type="number" inputMode="numeric" min={1} defaultValue={espacio?.capacidad} className={estiloCampo} {...inv('capacidad')} />
      </Campo>
      <Campo id="descripcion" etiqueta="Descripción (opcional)" error={errorDe('descripcion')}>
        <textarea id="descripcion" name="descripcion" rows={3} defaultValue={espacio?.descripcion ?? ''} className={`${estiloCampo} py-2`} {...inv('descripcion')} />
      </Campo>
      <Campo id="estado" etiqueta="Estado" error={errorDe('estado')} ayuda="Solo los espacios activos se pueden reservar.">
        <select id="estado" name="estado" defaultValue={espacio?.estado ?? 'activo'} className={estiloCampo} {...inv('estado')}>
          {ESTADOS_ESPACIO.map((s) => <option key={s} value={s}>{ETIQUETA_ESTADO_ESPACIO[s].texto}</option>)}
        </select>
      </Campo>
      {estado.error && <p role="alert" className="text-sm text-red-600">{estado.error}</p>}
      <button type="submit" disabled={pendiente}
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-nexora-blue px-4 font-medium text-white disabled:opacity-60 md:w-auto">
        {pendiente && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {espacio ? 'Guardar cambios' : 'Crear espacio'}
      </button>
    </form>
  );
}
