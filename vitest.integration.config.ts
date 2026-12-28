import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    name: "integration",
    environment: "node",
    include: ["**/*.integration.test.ts"],
    exclude: ["**/*.unit.test.ts", "node_modules/**"],
    globals: true,
    globalSetup: ["test/setup/mongo.global-setup.ts"],
    setupFiles: ["test/setup/mongo.setup.ts"],
    pool: "forks",
    // maxForks: 1,
    testTimeout: 30_000,
    hookTimeout: 30_000,
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html", "lcov"],
      reportsDirectory: "./coverage/integration",
      include: ["modules/**/infrastructure/**"],
      exclude: [
        "modules/**/domain/**",
        "modules/**/application/**",
        "modules/**/presentation/**",
        "**/*.d.ts",
        "**/*.config.*",
      ],
      thresholds: {
        lines: 70,
        functions: 70,
        branches: 65,
        statements: 70,
      },
    },
  },
})
