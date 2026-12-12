import { FinanciamientoGraciasView } from "@/app/(routes)/(public)/(comercial)/comercial/financiamiento/gracias/Financiamiento-Gracias-View"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"
import { type FINANCIAMIENTO_GRACIAS_PAGE_PROPS } from "@/types"

export const metadata = buildPageMetadata({
  title: "Cotización Registrada",
  description:
    "Tu solicitud de cotización fue recibida. Un asesor de Automotores Inka se pondrá en contacto contigo a la brevedad.",
  path: "/comercial/financiamiento/gracias",
  noindex: true,
})

export default async function FinanciamientoGraciasPage({
  searchParams,
}: FINANCIAMIENTO_GRACIAS_PAGE_PROPS) {
  const { id } = await searchParams
  return <FinanciamientoGraciasView cotizacionId={id} />
}
