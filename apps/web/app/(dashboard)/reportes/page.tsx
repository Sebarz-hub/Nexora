// apps/web/app/(dashboard)/reportes/page.tsx
// Placeholder M5 — Reportes y seguimiento (RF26–RF30).

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ReportesPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Reportes</CardTitle>
        <CardDescription>
          M5 — Reportes de ocupación, inventario y novedades. Exportes PDF/Excel.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">Próximamente.</p>
      </CardContent>
    </Card>
  );
}