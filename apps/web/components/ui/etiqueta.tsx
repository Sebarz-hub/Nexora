const TONOS = {
  exito: 'bg-teal-50 text-teal-700',
  neutro: 'bg-gray-100 text-gray-600',
  aviso: 'bg-amber-50 text-amber-800',
  error: 'bg-red-50 text-red-700',
} as const;

export function Etiqueta({ tono, children }: { tono: keyof typeof TONOS; children: React.ReactNode }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${TONOS[tono]}`}>{children}</span>;
}
