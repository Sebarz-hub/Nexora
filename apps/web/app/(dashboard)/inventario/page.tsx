// apps/web/app/(dashboard)/inventario/page.tsx
// Placeholder M3 — Gestión de Inventario (RF14–RF20).

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function InventarioPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Inventario</CardTitle>
        <CardDescription>
          M3 — Gestión de Inventario (RF14–20).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">Próximamente.</p>
      </CardContent>
    </Card>
  );
}