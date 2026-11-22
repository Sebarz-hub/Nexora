// apps/web/lib/utils.ts
// Utilidades compartidas. cn() es el helper estándar de shadcn/ui.

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Formatea fecha en es-CO con horario de 24h. */
export function formatFecha(fecha: Date | string): string {
  const d = typeof fecha === "string" ? new Date(fecha) : fecha;
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);
}

/** Devuelve la fecha actual en ISO (zona local). */
export function ahoraISO(): string {
  return new Date().toISOString();
}