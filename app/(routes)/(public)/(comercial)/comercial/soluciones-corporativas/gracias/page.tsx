import { SolucionesCoporativasGracias } from "@/app/(routes)/(public)/(comercial)/comercial/soluciones-corporativas/gracias/components/Soluciones-Coporativas-Gracias"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"

export const metadata = buildPageMetadata({
  title: "Cotización Registrada",
  description:
    "Tu solicitud de cotización de flota fue recibida. Un asesor de Automotores Inka se pondrá en contacto contigo a la brevedad.",
  path: "/comercial/soluciones-corporativas/gracias",
  noindex: true,
})

export default function GraciasSolucinesCorporativasPage() {
  return <SolucionesCoporativasGracias />
}
