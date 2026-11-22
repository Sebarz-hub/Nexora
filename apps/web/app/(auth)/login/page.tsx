// apps/web/app/(auth)/login/page.tsx
// Pantalla de inicio de sesión (UI). La autenticación real se conectará en la
// tarea SDD correspondiente usando @supabase/ssr.

"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function LoginPage() {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [cargando, setCargando] = useState(false);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCargando(true);
    // TODO: reemplazar por signInWithPassword de Supabase en tarea SDD.
    console.info("[login] pendiente de integración con Supabase", {
      correo,
    });
    setTimeout(() => setCargando(false), 600);
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Iniciar sesión</CardTitle>
        <CardDescription>
          Ingresa con tu correo institucional para acceder a NEXORA.
        </CardDescription>
      </CardHeader>
      <form onSubmit={onSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="correo">Correo electrónico</Label>
            <Input
              id="correo"
              type="email"
              autoComplete="email"
              required
              placeholder="usuario@institucion.edu.co"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contrasena">Contraseña</Label>
            <Input
              id="contrasena"
              type="password"
              autoComplete="current-password"
              required
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col items-stretch gap-2">
          <Button type="submit" disabled={cargando}>
            {cargando ? "Ingresando..." : "Ingresar"}
          </Button>
          <Button asChild variant="link" type="button">
            <Link href="/recuperar-contrasena">
              ¿Olvidaste tu contraseña?
            </Link>
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}