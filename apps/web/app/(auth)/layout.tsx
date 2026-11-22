// apps/web/app/(auth)/layout.tsx
// Layout para rutas públicas de autenticación.

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      {children}
    </main>
  );
}