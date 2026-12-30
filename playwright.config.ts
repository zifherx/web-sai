import { defineConfig, devices } from "@playwright/test"

/**
 * E2E con Playwright.
 * - Local: levanta `pnpm dev` y prueba contra http://localhost:3000.
 * - CI: prueba contra el Preview de Vercel (E2E_BASE_URL). Si el Preview tiene
 *   Deployment Protection, e2e/fixtures.ts envía el "Protection Bypass for
 *   Automation" (VERCEL_AUTOMATION_BYPASS_SECRET).
 */
const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000"

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    locale: "es-PE",
    timezoneId: "America/Lima",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: "pnpm dev",
        url: baseURL,
        reuseExistingServer: true,
        timeout: 120_000,
      },
})
