// apps/web/components/layout/header.tsx
// Header del dashboard. Título + acciones globales (logout, perfil).

export function Header({ titulo }: { titulo: string }) {
  return (
    <header className="flex h-14 items-center justify-between border-b bg-background px-4">
      <h1 className="text-base font-semibold">{titulo}</h1>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span>Sesión activa</span>
      </div>
    </header>
  );
}