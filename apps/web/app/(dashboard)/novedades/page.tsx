// apps/web/app/(dashboard)/novedades/page.tsx
// Placeholder Novedades (RF19).

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function NovedadesPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Novedades</CardTitle>
        <CardDescription>
          Reporte y seguimiento de novedades en espacios e inventario (RF19).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">Próximamente.</p>
      </CardContent>
    </Card>
  );
}