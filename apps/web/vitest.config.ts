import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/unit/setup.ts"],
    include: ['tests/unit/**/*.{test,spec}.{ts,tsx}', 'lib/**/*.test.ts', 'tests/rls/**/*.test.ts'],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      // Umbrales RNF24: 70 % mínimo en módulos críticos.
      thresholds: {
        "lib/validations/reservas.ts": {
          lines: 70,
          functions: 70,
          branches: 70,
          statements: 70,
        },
        "lib/validations/inventario.ts": {
          lines: 70,
          functions: 70,
          branches: 70,
          statements: 70,
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "./"),
    },
  },
});