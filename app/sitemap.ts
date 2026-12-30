import { IS_PRODUCTION, SITE_URL } from "@/lib/seo/site"
import { legalQueries } from "@/modules/legal/presentation/legal.queries"
import { marcaQueries } from "@/modules/marca/presentation/marca.queries"
import { vehiculoQueries } from "@/modules/vehiculo/presentation/vehiculo.queries"
import type { MetadataRoute } from "next"

export const revalidate = 3600

const STATIC_ROUTES = [
  "/",
  "/catalogo",
  "/comercial/financiamiento",
  "/comercial/soluciones-corporativas",
  "/comercial/beneficios-repsol",
  "/posventa/separa-tu-cita",
  "/posventa/talleres",
  "/nosotros/empresa",
  "/nosotros/ubicanos",
  "/legal/promociones",
  // Campañas con fallback en constantes (hasta completar la migración L4)
  "/legal/promociones/sorteo-geely-monjaro",
  "/legal/promociones/sorteo-navidad-en-marcha",
  "/legal/terminos-condiciones",
  "/legal/accesibilidad",
  "/legal/copyright",
] as const

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!IS_PRODUCTION) return []

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((path) => ({
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
  }))

  const catalogoEntries = await getCatalogoEntries().catch((err: unknown) => {
    console.error("[sitemap] No se pudieron obtener los vehículos:", err)
    return []
  })

  // Campañas con página propia publicadas en el CMS (incluye las vencidas).
  const promocionEntries: MetadataRoute.Sitemap = (
    await legalQueries.listPromotionSlugs()
  ).map((slug) => ({ url: `${SITE_URL}/legal/promociones/${slug}` }))

  const staticUrls = new Set(staticEntries.map((e) => e.url))
  return [
    ...staticEntries,
    ...promocionEntries.filter((e) => !staticUrls.has(e.url)),
    ...catalogoEntries,
  ]
}

async function getCatalogoEntries(): Promise<MetadataRoute.Sitemap> {
  const marcas = await marcaQueries.getActive()

  const porMarca = await Promise.all(
    marcas.map(async (marca) => {
      const vehiculos = await vehiculoQueries.getByMarca(marca.id)
      return vehiculos.map((vehiculo) => ({
        url: `${SITE_URL}/catalogo/${marca.slug}/${vehiculo.slug}`,
      }))
    })
  )

  return porMarca.flat()
}
