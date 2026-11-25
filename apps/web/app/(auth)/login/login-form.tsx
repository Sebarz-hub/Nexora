'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useFormState, useFormStatus } from 'react-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { iniciarSesion, type EstadoLogin } from './actions';

function Enviar() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}
      className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-nexora-blue px-4 font-medium text-white hover:opacity-90 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nexora-blue">
      {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      Iniciar sesión
    </button>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [estado, accion] = useFormState<EstadoLogin, FormData>(iniciarSesion, {});
  const [ver, setVer] = useState(false);
  const campo = 'mt-1 min-h-11 w-full rounded-lg border border-nexora-slate/40 px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nexora-blue';

  return (
    <form action={accion} className="mt-6 space-y-4" noValidate>
      <input type="hidden" name="next" value={next ?? ''} />
      <div>
        <label htmlFor="correo" className="text-sm font-medium">Correo institucional</label>
        <input id="correo" name="correo" type="email" autoComplete="username" required defaultValue={estado.correo} className={campo} />
      </div>
      <div>
        <label htmlFor="contrasena" className="text-sm font-medium">Contraseña</label>
        <div className="relative">
          <input id="contrasena" name="contrasena" type={ver ? 'text' : 'password'} autoComplete="current-password" required className={`${campo} pr-12`} />
          <button type="button" onClick={() => setVer((v) => !v)} aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="absolute right-0 top-1 flex h-11 w-11 items-center justify-center text-nexora-slate">
            {ver ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </div>
      {estado.error && <p role="alert" className="text-sm text-red-600">{estado.error}</p>}
      <Enviar />
      <p className="text-center text-sm">
        <Link href="/recuperar" className="text-nexora-blue underline">¿Olvidaste tu contraseña?</Link>
      </p>
    </form>
  );
}
