// apps/web/hooks/use-toast.ts
// Hook minimalista de toast. Sustituye al patrón shadcn completo cuando se
// conecten los componentes <Toaster /> + <Toast /> reales.
//
// La versión actual es un stub funcional basado en un Set en memoria; suficiente
// para validar la API sin requerir dependencias adicionales.

"use client";

import { useCallback, useState } from "react";

export interface MensajeToast {
  id: string;
  titulo?: string;
  descripcion?: string;
  tipo?: "exito" | "error" | "info";
}

export function useToast() {
  const [mensajes, setMensajes] = useState<MensajeToast[]>([]);

  const push = useCallback((m: Omit<MensajeToast, "id">) => {
    const id = crypto.randomUUID();
    setMensajes((prev) => [...prev, { id, ...m }]);
    // Auto-dismiss a los 4 s.
    setTimeout(() => {
      setMensajes((prev) => prev.filter((x) => x.id !== id));
    }, 4000);
  }, []);

  const dismiss = useCallback((id: string) => {
    setMensajes((prev) => prev.filter((x) => x.id !== id));
  }, []);

  return { mensajes, push, dismiss };
}