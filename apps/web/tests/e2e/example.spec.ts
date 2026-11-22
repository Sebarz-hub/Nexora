// apps/web/tests/e2e/example.spec.ts
// E2E smoke: carga la página de login y verifica título. Marcado como test
// informativo; los flujos reales (login, reservar, reportar) se añaden en
// tareas SDD posteriores.

import { test, expect } from "@playwright/test";

test.describe("NEXORA — smoke", () => {
  test("la página /login carga", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: /iniciar sesión/i })).toBeVisible();
  });

  test("el dashboard redirige a /login sin sesión", async ({ page }) => {
    await page.goto("/");
    // El middleware debe redirigir porque no hay sesión.
    await expect(page).toHaveURL(/\/login/);
  });
});