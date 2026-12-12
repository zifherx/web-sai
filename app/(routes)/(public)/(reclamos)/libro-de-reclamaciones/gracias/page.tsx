import { ReclamoGraciasView } from "@/app/(routes)/(public)/(reclamos)/libro-de-reclamaciones/gracias/components/Reclamo-Gracias-View"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"
import { type GRACIAS_PAGE_RECLAMO_PROPS } from "@/types"

export const metadata = buildPageMetadata({
  title: "Reclamo Registrado",
  description:
    "Tu reclamo ha sido registrado exitosamente. Un asesor de Automotores Inka se pondrá en contacto contigo a la brevedad.",
  path: "/libro-de-reclamaciones/gracias",
  noindex: true,
})

export default async function GraciasReclamoPage({
  searchParams,
}: GRACIAS_PAGE_RECLAMO_PROPS) {
  const { nro } = await searchParams

  return <ReclamoGraciasView numeroReclamo={nro ?? ""} />
}
