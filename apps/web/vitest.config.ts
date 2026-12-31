import { defineConfig } from "vitest/config";
import { coverage } from "../../vitest.coverage.mjs";
import path from "node:path";

export default defineConfig({
  esbuild: {
    jsx: "automatic",
  },
  test: {
    // Coverage baseline updated 31.12.2026 (pct rounded down, minus 1). Raise as tests grow.
    coverage: coverage({ lines: 4, functions: 57, branches: 59, statements: 4 }),
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
