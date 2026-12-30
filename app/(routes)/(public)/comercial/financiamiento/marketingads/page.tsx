import { MarketingadsView } from "@/app/(routes)/(public)/comercial/financiamiento/marketingads/_components/Marketingads-View"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"
import { type FINANCIA_TU_AUTO_PAGE_PROPS } from "@/types"

export const metadata = buildPageMetadata({
  title: "Financia tu Auto",
  description:
    "Encuentra tu auto ideal en simples pasos: elige marca, modelo y concesionario, y evalúa tu financiamiento vehicular con Automotores Inka.",
  path: "/comercial/financiamiento/marketingads",
  noindex: true,
})

export default async function MarketingADSPage({
  searchParams,
}: FINANCIA_TU_AUTO_PAGE_PROPS) {
  const params = await searchParams

  return (
    <MarketingadsView
      // Step 1 - Marca
      initialMarcaId={params.marcaId ?? ""}
      initialMarcaSlug={params.marcaSlug ?? ""}
      initialMarcaNombre={params.marcaNombre ?? ""}
      initialMarcaIdNovaly={Number(params.marcaIdNovaly) || 0}
      // Step 2 - Modelo
      initialVehiculoId={params.vehiculoId ?? ""}
      initialVehiculoSlug={params.vehiculoSlug ?? ""}
      initialVehiculoNombre={params.vehiculoNombre ?? ""}
      initialPrecioBase={params.precioBase ? Number(params.precioBase) : 0}
      // Step 3 - Sede
      initialSedeId={params.sedeId ?? ""}
      initialSedeNombre={params.sedeNombre ?? ""}
      initialSedeCiudad={params.sedeCiudad ?? ""}
      initialUtmSource={params.utm_source ?? ""}
      initialUtmMedium={params.utm_medium ?? ""}
      initialUtmCampaign={params.utm_campaign ?? ""}
      initialUtmTerm={params.utm_term ?? ""}
      initialUtmContent={params.utm_content ?? ""}
    />
  )
}
