import { LoginForm } from './login-form';

export const metadata = { title: 'Iniciar sesión · NEXORA' };

export default function LoginPage({ searchParams }: { searchParams: { next?: string; error?: string } }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-nexora-cloud p-4">
      <div className="w-full max-w-md rounded-xl border border-nexora-slate/20 bg-white p-6 shadow-sm md:p-8">
        <h1 className="font-display text-2xl font-bold text-nexora-blue">NEXORA</h1>
        <p className="mt-1 text-sm text-nexora-slate">Inicia sesión con tu correo institucional.</p>
        {searchParams.error === 'inactivo' && (
          <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            Tu cuenta no está activa o no tiene un perfil asignado. Comunícate con la administración.
          </p>
        )}
        <LoginForm next={searchParams.next} />
      </div>
    </main>
  );
}
