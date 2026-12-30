import { esperarFormulario, expect, test } from "@/e2e/fixtures"

/**
 * Validación del lado del cliente: se intenta enviar vacío y se esperan
 * mensajes de error. No se completa ningún envío real.
 */
test("Separa tu cita: no deja enviar el formulario vacío", async ({ page }) => {
  await page.goto("/posventa/separa-tu-cita")
  await esperarFormulario(page)
  const enviar = page.locator('form button[type="submit"]').first()
  await enviar.scrollIntoViewIfNeeded()
  if (await enviar.isDisabled()) {
    // El botón se habilita recién con los datos mínimos: también es válido.
    await expect(enviar).toBeDisabled()
    return
  }
  await enviar.click()
  await expect(
    page.locator('[data-invalid="true"], [aria-invalid="true"]').first()
  ).toBeVisible()
  await expect(page).toHaveURL(/separa-tu-cita$/)
})

test("Libro de reclamaciones: no deja enviar el formulario vacío", async ({
  page,
}) => {
  await page.goto("/libro-de-reclamaciones")
  await esperarFormulario(page)
  const enviar = page.locator('form button[type="submit"]').last()
  await enviar.scrollIntoViewIfNeeded()
  if (await enviar.isDisabled()) {
    await expect(enviar).toBeDisabled()
    return
  }
  await enviar.click()
  await expect(
    page.locator('[data-invalid="true"], [aria-invalid="true"]').first()
  ).toBeVisible()
  await expect(page).not.toHaveURL(/gracias/)
})
