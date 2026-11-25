const ZONA = 'America/Bogota';

/** Convierte un tstzrange de PostgREST (["2026-11-20 13:00:00+00","2026-11-20 15:00:00+00")) a fechas. */
export function parseRango(rango: string): { inicio: Date; fin: Date } | null {
  const m = rango.match(/^[\[(]"?([^",]+)"?,"?([^")\]]+)"?[)\]]$/);
  if (!m) return null;
  const aFecha = (s: string) => new Date(s.trim().replace(' ', 'T').replace(/([+-]\d\d)$/, '$1:00'));
  const inicio = aFecha(m[1] ?? "");
  const fin = aFecha(m[2] ?? "");
  return Number.isNaN(inicio.getTime()) || Number.isNaN(fin.getTime()) ? null : { inicio, fin };
}

const mayus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function formatearFecha(d: Date): string {
  return mayus(new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: ZONA }).format(d));
}
export function formatearHora(d: Date): string {
  return new Intl.DateTimeFormat('es-CO', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: ZONA }).format(d);
}
export function formatearFechaHora(d: Date): string {
  return `${new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric', timeZone: ZONA }).format(d)} · ${formatearHora(d)}`;
}
export function formatearRango(inicio: Date, fin: Date): string {
  return `${formatearFecha(inicio)} · ${formatearHora(inicio)} – ${formatearHora(fin)}`;
}
