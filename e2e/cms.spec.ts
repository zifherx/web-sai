import { esperarFormulario, expect, test } from "@/e2e/fixtures"

const EMAIL = process.env.E2E_USER_EMAIL
const PASSWORD = process.env.E2E_USER_PASSWORD

test("el CMS sin sesión redirige a /login", async ({ page }) => {
  await page.goto("/cms/sedes")
  await expect(page).toHaveURL(/\/login/)
  await expect(page.locator("#input-email")).toBeVisible()
})

test("credenciales inválidas muestran un error y no entran", async ({
  page,
}) => {
  await page.goto("/login")
  await esperarFormulario(page)
  await page.locator("#input-email").fill("no-existe@ejemplo.com")
  await page.locator("#input-password").fill("clave-incorrecta-123")
  await page.locator('button[type="submit"]').click()
  await expect(page.locator("[data-sonner-toast]").first()).toBeVisible({
    timeout: 15_000,
  })
  await expect(page).toHaveURL(/\/login/)
})

test.describe("con usuario de prueba", () => {
  // Usuario dedicado en DESA (nunca el admin de PROD): E2E_USER_EMAIL / E2E_USER_PASSWORD.
  test.skip(!EMAIL || !PASSWORD, "Sin credenciales E2E: se omite")

  test("inicia sesión y navega a Sedes y Media", async ({ page }) => {
    await page.goto("/login")
    await esperarFormulario(page)
    await page.locator("#input-email").fill(EMAIL ?? "")
    await page.locator("#input-password").fill(PASSWORD ?? "")
    await page.locator('button[type="submit"]').click()
    await expect(page).toHaveURL(/\/cms\/dashboard/)

    await page.goto("/cms/sedes")
    await expect(page.getByRole("heading", { name: "Sedes" })).toBeVisible()
    await page.getByRole("radio", { name: "Vista de tarjetas" }).click()

    await page.goto("/cms/media")
    await expect(
      page.getByRole("heading", { name: "Biblioteca de medios" })
    ).toBeVisible()
  })
})
