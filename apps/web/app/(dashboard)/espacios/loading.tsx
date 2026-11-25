export default function Cargando() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Cargando espacios">
      <div className="h-8 w-40 animate-pulse rounded bg-gray-200" />
      <div className="h-11 animate-pulse rounded-lg bg-gray-200" />
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-gray-200" />)}
      </div>
    </div>
  );
}
