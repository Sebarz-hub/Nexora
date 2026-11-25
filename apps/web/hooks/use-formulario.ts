'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useFormState } from 'react-dom';
import type { ZodTypeAny } from 'zod';
import { porCampo, type EstadoForm } from '@/lib/estado-form';

/** Valida con Zod en el cliente y vuelve a validar en la Server Action (cap. 2). */
export function useFormulario(accion: (previo: EstadoForm, datos: FormData) => Promise<EstadoForm>, schema: ZodTypeAny) {
  const [estado, enviar] = useFormState(accion, {} as EstadoForm);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [pendiente, iniciar] = useTransition();

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const r = schema.safeParse(Object.fromEntries(datos));
    if (!r.success) return setErrores(porCampo(r.error));
    setErrores({});
    iniciar(() => enviar(datos));
  };
  const errorDe = (campo: string) => errores[campo] ?? estado.errores?.[campo];
  return { estado, onSubmit, pendiente, errorDe };
}
