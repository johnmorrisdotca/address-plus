import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    globals: true,
    environment: "node",
    include: [
      "src/**/*.test.ts",
      "src/**/*.spec.ts",
      "src/downloads.test.js",
      "src/docs-site.test.js",
      "src/readme.test.js",
      "src/family-thumbnail.test.js",
      "scripts/**/*.test.ts",
    ],
    watch: false,
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.test.ts", "src/**/*.spec.ts", "src/**/*.d.ts"],
      reporter: ["text", "html", "lcov"],
      thresholds: { lines: 90, branches: 82, functions: 88, statements: 89 },
    },
  },
});
