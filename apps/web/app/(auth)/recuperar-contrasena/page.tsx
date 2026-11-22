// apps/web/app/(auth)/recuperar-contrasena/page.tsx
// Pantalla de recuperación de contraseña (UI).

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

export default function RecuperarContrasenaPage() {
  const [correo, setCorreo] = useState("");
  const [enviado, setEnviado] = useState(false);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // TODO: integrar con resetPasswordForEmail en tarea SDD.
    console.info("[recuperar-contrasena] pendiente de integración", { correo });
    setEnviado(true);
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Recuperar contraseña</CardTitle>
        <CardDescription>
          Te enviaremos un enlace para restablecer tu contraseña.
        </CardDescription>
      </CardHeader>
      <form onSubmit={onSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="correo-recuperar">Correo electrónico</Label>
            <Input
              id="correo-recuperar"
              type="email"
              required
              placeholder="usuario@institucion.edu.co"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
            />
          </div>
          {enviado && (
            <p className="text-sm text-muted-foreground">
              Si el correo existe, enviaremos un enlace de recuperación.
            </p>
          )}
        </CardContent>
        <CardFooter className="flex flex-col items-stretch gap-2">
          <Button type="submit">Enviar enlace</Button>
          <Button asChild variant="link" type="button">
            <Link href="/login">Volver a iniciar sesión</Link>
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}