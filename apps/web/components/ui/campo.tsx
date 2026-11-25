export const estiloCampo =
  'mt-1 min-h-11 w-full rounded-lg border border-nexora-slate/40 bg-white px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nexora-blue';

export function Campo({ id, etiqueta, error, ayuda, children }: { id: string; etiqueta: string; error?: string; ayuda?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">{etiqueta}</label>
      {children}
      {ayuda && !error && <p className="mt-1 text-xs text-nexora-slate">{ayuda}</p>}
      {error && <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
