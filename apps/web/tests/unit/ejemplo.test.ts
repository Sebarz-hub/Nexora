// apps/web/tests/unit/ejemplo.test.ts
// Test mínimo para validar el pipeline de Vitest.

import { describe, it, expect } from "vitest";
import { esquemaReserva } from "@/lib/validations/reservas";

describe("ejemplo (smoke test del pipeline)", () => {
  it("1 + 1 = 2", () => {
    expect(1 + 1).toBe(2);
  });

  it("el esquema de reserva rechaza fecha_fin <= fecha_inicio", () => {
    const resultado = esquemaReserva.safeParse({
      espacio_id: "11111111-1111-1111-1111-111111111111",
      fecha_inicio: "2026-07-20T10:00:00Z",
      fecha_fin: "2026-07-20T09:00:00Z",
      motivo: "invertido",
    });
    expect(resultado.success).toBe(false);
  });

  it("el esquema de reserva acepta un rango válido", () => {
    const resultado = esquemaReserva.safeParse({
      espacio_id: "11111111-1111-1111-1111-111111111111",
      fecha_inicio: "2026-07-20T08:00:00Z",
      fecha_fin: "2026-07-20T10:00:00Z",
      motivo: "Clase de ADSO",
    });
    expect(resultado.success).toBe(true);
  });
});