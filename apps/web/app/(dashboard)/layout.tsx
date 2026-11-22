// apps/web/app/(dashboard)/layout.tsx
// Layout autenticado: sidebar + header + contenido.

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <Header titulo="NEXORA" />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}