import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    name: "unit",
    environment: "node",
    include: ["**/*.unit.test.ts"],
    exclude: ["**/*.integration.test.ts", "node_modules/**"],
    globals: true,
    testTimeout: 10_000,
  },
})
