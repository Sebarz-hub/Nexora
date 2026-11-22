// apps/web/components/layout/sidebar.tsx
// Sidebar de navegación principal del dashboard.

import Link from "next/link";

const items = [
  { href: "/",          label: "Inicio" },
  { href: "/usuarios",  label: "Usuarios" },
  { href: "/espacios",  label: "Espacios" },
  { href: "/inventario", label: "Inventario" },
  { href: "/reservas",  label: "Reservas" },
  { href: "/novedades", label: "Novedades" },
  { href: "/reportes",  label: "Reportes" },
];

export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r bg-background md:block">
      <nav className="flex flex-col gap-1 p-4" aria-label="Navegación principal">
        <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          NEXORA
        </p>
        {items.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
          >
            {it.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}