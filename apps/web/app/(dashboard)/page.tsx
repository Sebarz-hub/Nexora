// apps/web/app/(dashboard)/page.tsx
// Dashboard home — KPIs principales (RF29). Datos mock; integración real en
// tarea SDD contra vw_ocupacion_espacios + tablas agregadas.

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface KpiProps {
  titulo: string;
  valor: number | string;
  descripcion: string;
  variante?: "default" | "secondary" | "destructive" | "outline";
}

function Kpi({ titulo, valor, descripcion, variante = "secondary" }: KpiProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{titulo}</CardTitle>
        <Badge variant={variante}>{titulo.split(" ")[0]}</Badge>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">{valor}</div>
        <CardDescription>{descripcion}</CardDescription>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Panel principal</h2>
        <p className="text-muted-foreground">
          Resumen operativo de NEXORA — datos de demostración.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Kpi
          titulo="Espacios ocupados"
          valor={12}
          descripcion="Reservas activas en este momento."
        />
        <Kpi
          titulo="Reservas hoy"
          valor={34}
          descripcion="Reservas confirmadas para hoy."
          variante="default"
        />
        <Kpi
          titulo="Novedades pendientes"
          valor={5}
          descripcion="Reportes sin resolver."
          variante="destructive"
        />
        <Kpi
          titulo="Inventario total"
          valor={248}
          descripcion="Items catalogados."
          variante="outline"
        />
      </div>
    </div>
  );
}