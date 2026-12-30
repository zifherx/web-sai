import { expect, test } from "@/e2e/fixtures"

/**
 * Humo del sitio público: solo lectura, sin enviar formularios
 * (un envío real crea leads, manda correos y llama a Novaly).
 */
const PAGINAS = [
  { path: "/", nombre: "Inicio" },
  { path: "/catalogo", nombre: "Catálogo" },
  { path: "/nosotros/ubicanos", nombre: "Ubícanos" },
  { path: "/posventa/talleres", nombre: "Talleres" },
  { path: "/posventa/separa-tu-cita", nombre: "Separa tu cita" },
  { path: "/libro-de-reclamaciones", nombre: "Libro de reclamaciones" },
  { path: "/legal/terminos-condiciones", nombre: "Términos" },
  { path: "/legal/promociones", nombre: "Promociones" },
]

for (const pagina of PAGINAS) {
  test(`${pagina.nombre} carga sin errores`, async ({ page }) => {
    const errores: string[] = []
    page.on("pageerror", (error) => errores.push(error.message))

    const response = await page.goto(pagina.path)
    expect(response?.status(), `HTTP de ${pagina.path}`).toBeLessThan(400)
    await expect(page.locator("main, [role=main], body").first()).toBeVisible()
    await expect(page).toHaveTitle(/.+/)
    expect(errores, "errores de JavaScript en la página").toEqual([])
  })
}

test("una ruta inexistente responde 404", async ({ page }) => {
  const response = await page.goto("/esta-pagina-no-existe")
  expect(response?.status()).toBe(404)
})

test("Ubícanos lista sedes con su imagen (o la imagen por defecto)", async ({
  page,
}) => {
  await page.goto("/nosotros/ubicanos")
  const imagenes = page
    .locator("img[alt]")
    .filter({ hasNot: page.locator("[aria-hidden=true]") })
  await expect(imagenes.first()).toBeVisible()
  // Ninguna imagen rota: naturalWidth 0 = no cargó (antes faltaba placeholder.jpg).
  const rotas = await page.evaluate(() =>
    Array.from(document.images)
      .filter((img) => img.complete && img.naturalWidth === 0)
      .map((img) => img.currentSrc || img.src)
  )
  expect(rotas).toEqual([])
})
