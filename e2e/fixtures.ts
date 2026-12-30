import { type Page, test as base } from "@playwright/test"

const ANALITICA =
  /googletagmanager\.com|google-analytics\.com|analytics\.google\.com|connect\.facebook\.net|facebook\.com\/tr|\/_vercel\/(insights|speed-insights)\//

/**
 * `test` del proyecto. Importar siempre desde aquí, no de "@playwright/test".
 * - Envía el bypass de Vercel solo al sitio probado, nunca a terceros.
 * - Bloquea la analítica: las visitas de los tests no llegan a GA4 ni a Meta.
 */
export const test = base.extend({
  context: async ({ context, baseURL }, provide) => {
    const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET
    if (bypass && baseURL) {
      await context.route(`${new URL(baseURL).origin}/**`, (route) =>
        route.continue({
          headers: {
            ...route.request().headers(),
            "x-vercel-protection-bypass": bypass,
            "x-vercel-set-bypass-cookie": "true",
          },
        })
      )
    }
    await context.route(ANALITICA, (route) => route.abort())
    await provide(context)
  },
})

/**
 * Espera a que React hidrate el último formulario de la página. Un clic antes
 * de eso lo envía el navegador (recarga la página) y el test falla sin motivo.
 */
export async function esperarFormulario(page: Page) {
  await page.locator("form").last().waitFor()
  await page.waitForFunction(() => {
    const form = Array.from(document.querySelectorAll("form")).at(-1)
    return !!form && Object.keys(form).some((k) => k.startsWith("__reactProps"))
  })
}

export { expect } from "@playwright/test"
