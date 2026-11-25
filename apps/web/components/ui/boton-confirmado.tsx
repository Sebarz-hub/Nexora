'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { EstadoForm } from '@/lib/estado-form';
import { ConfirmDialog } from './confirm-dialog';

type Props = {
  etiqueta: string; titulo: string; descripcion: string; confirmar: string;
  peligro?: boolean; deshabilitado?: boolean; accion: () => Promise<EstadoForm>;
};

export function BotonConfirmado({ etiqueta, titulo, descripcion, confirmar, peligro, deshabilitado, accion }: Props) {
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState<string>();
  const [pendiente, iniciar] = useTransition();
  const router = useRouter();

  const ejecutar = () =>
    iniciar(async () => {
      const r = await accion();
      setError(r.error);
      setAbierto(false);
      if (!r.error) router.refresh();
    });

  return (
    <div>
      <button type="button" disabled={deshabilitado} onClick={() => setAbierto(true)}
        className="min-h-11 rounded-lg border border-nexora-slate/40 px-4 text-sm disabled:opacity-50">
        {etiqueta}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
      <ConfirmDialog abierto={abierto} titulo={titulo} descripcion={descripcion} confirmar={confirmar}
        peligro={peligro} pendiente={pendiente} onConfirmar={ejecutar} onCancelar={() => setAbierto(false)} />
    </div>
  );
}
