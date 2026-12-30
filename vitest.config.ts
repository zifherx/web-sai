import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    projects: ["vitest.unit.config.ts", "vitest.integration.config.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text-summary", "json-summary", "json", "html", "lcov"],
      reportsDirectory: "./coverage",
      include: [
        "modules/**/domain/**",
        "modules/**/application/**",
        "shared/**",
      ],
      exclude: [
        "modules/**/infrastructure/**",
        "modules/**/presentation/**",
        "shared/infrastructure/**",
        "test/**",
        "**/*.d.ts",
        "**/*.config.*",
      ],
      reportOnFailure: true,
      thresholds: {
        statements: 40,
        branches: 35,
        functions: 35,
        lines: 40,
      },
    },
  },
})
