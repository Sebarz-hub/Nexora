'use client';

import { useEffect, useId, useRef } from 'react';

type Props = {
  abierto: boolean; titulo: string; descripcion: string; confirmar: string;
  peligro?: boolean; pendiente?: boolean; onConfirmar: () => void; onCancelar: () => void;
};

/** Confirmacion explicita para acciones de alto riesgo (cap. 9). Usa <dialog>: foco atrapado y Esc nativos. */
export function ConfirmDialog({ abierto, titulo, descripcion, confirmar, peligro, pendiente, onConfirmar, onCancelar }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  return (
    <dialog ref={ref} onClose={onCancelar} aria-labelledby={id} className="w-[calc(100%-2rem)] max-w-md rounded-xl p-0 backdrop:bg-black/40">
      <div className="p-6">
        <h2 id={id} className="text-lg font-semibold">{titulo}</h2>
        <p className="mt-2 text-sm text-nexora-slate">{descripcion}</p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onCancelar} className="min-h-11 rounded-lg border border-nexora-slate/40 px-4 text-sm">Cancelar</button>
          <button type="button" onClick={onConfirmar} disabled={pendiente}
            className={`min-h-11 rounded-lg px-4 text-sm font-medium text-white disabled:opacity-60 ${peligro ? 'bg-red-600' : 'bg-nexora-blue'}`}>
            {confirmar}
          </button>
        </div>
      </div>
    </dialog>
  );
}
