import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    projects: ["vitest.unit.config.ts", "vitest.integration.config.ts"],
  },
})
