// apps/web/app/layout.tsx
// Layout raíz: HTML, fuentes, providers, lang es-CO.

import type { Metadata, Viewport } from "next";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: {
    default: "NEXORA",
    template: "%s — NEXORA",
  },
  description:
    "Automatización Inteligente para Infraestructuras Modernas — Sistema de gestión de recursos institucionales.",
  applicationName: "NEXORA",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es-CO">
      <body className="min-h-screen bg-background font-sans antialiased">
        {children}
      </body>
    </html>
  );
}