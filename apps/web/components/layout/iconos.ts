import { AlertTriangle, BarChart3, Building2, CalendarDays, LayoutDashboard, Package, Users, type LucideIcon } from 'lucide-react';

const ICONOS: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  espacios: Building2,
  reservas: CalendarDays,
  inventario: Package,
  novedades: AlertTriangle,
  usuarios: Users,
  reportes: BarChart3,
};

export function iconoDe(clave: string): LucideIcon {
  return ICONOS[clave] ?? LayoutDashboard;
}
