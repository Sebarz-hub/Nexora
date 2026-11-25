'use client';

export default function ErrorLista({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
      <p className="text-sm text-red-700">No pudimos cargar la información. Revisa tu conexión e inténtalo de nuevo.</p>
      <button type="button" onClick={reset} className="mt-4 min-h-11 rounded-lg bg-nexora-blue px-4 text-sm font-medium text-white">Reintentar</button>
    </div>
  );
}
