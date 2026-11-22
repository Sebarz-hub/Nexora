// apps/web/app/(dashboard)/reservas/page.tsx
// Placeholder M4 — Gestión de Reservas (RF21–RF25, RN3, RN4, RN8).

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ReservasPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Reservas</CardTitle>
        <CardDescription>
          M4 — Gestión de Reservas (RF21–25). Validación de solapamientos (RN3),
          aprobación de externos (RN4), auto-finalización (RN8).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">Próximamente.</p>
      </CardContent>
    </Card>
  );
}