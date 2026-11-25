'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { estiloCampo } from '@/components/ui/campo';
import { ROLES, type Rol } from '@/lib/permisos';
import { ETIQUETA_ROL } from '@/lib/tipos';
import { cambiarRol } from '../actions';

export function CambiarRol({ usuarioId, nombre, rolActual }: { usuarioId: string; nombre: string; rolActual: Rol }) {
  const [nuevo, setNuevo] = useState<Rol>(rolActual);
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState<string>();
  const [pendiente, iniciar] = useTransition();
  const router = useRouter();

  const confirmar = () =>
    iniciar(async () => {
      const r = await cambiarRol(usuarioId, nuevo);
      setError(r.error);
      setAbierto(false);
      if (r.error) setNuevo(rolActual);
      else router.refresh();
    });

  return (
    <div className="max-w-xl space-y-2">
      <label htmlFor="rol" className="text-sm font-medium">Rol</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <select id="rol" value={nuevo} onChange={(e) => setNuevo(e.target.value as Rol)} className={`${estiloCampo} mt-0 sm:flex-1`}>
          {ROLES.map((r) => <option key={r} value={r}>{ETIQUETA_ROL[r]}</option>)}
        </select>
        <button type="button" disabled={nuevo === rolActual} onClick={() => setAbierto(true)}
          className="min-h-11 rounded-lg bg-nexora-blue px-4 text-sm font-medium text-white disabled:opacity-50">
          Cambiar rol
        </button>
      </div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <ConfirmDialog abierto={abierto} peligro pendiente={pendiente} confirmar="Confirmar cambio"
        titulo="Cambiar rol de usuario"
        descripcion={`Vas a cambiar el rol de ${nombre} de ${ETIQUETA_ROL[rolActual]} a ${ETIQUETA_ROL[nuevo]}. Cambia de inmediato lo que puede ver y hacer, y queda en el historial de auditoría.`}
        onConfirmar={confirmar} onCancelar={() => setAbierto(false)} />
    </div>
  );
}
