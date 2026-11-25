import Link from 'next/link';

export function EstadoVacio({ mensaje, accion }: { mensaje: string; accion?: { href: string; texto: string } }) {
  return (
    <div className="rounded-xl border border-dashed border-nexora-slate/40 bg-white p-8 text-center">
      <p className="text-sm text-nexora-slate">{mensaje}</p>
      {accion && (
        <Link href={accion.href} className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-nexora-blue px-4 text-sm font-medium text-white">
          {accion.texto}
        </Link>
      )}
    </div>
  );
}
