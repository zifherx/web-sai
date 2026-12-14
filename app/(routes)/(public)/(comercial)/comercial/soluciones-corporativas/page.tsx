import { SolucionesCorporativasView } from "@/app/(routes)/(public)/(comercial)/comercial/soluciones-corporativas/components/Soluciones-Corporativas-View"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"

export const metadata = buildPageMetadata({
  title: "Soluciones Corporativas",
  description:
    "Soluciones flexibles para la flota de tu empresa, con el respaldo de la red de concesionarios más grande del norte del Perú. Cotiza con Automotores Inka.",
  path: "/comercial/soluciones-corporativas",
})

export default function SolucionesCorporativasPage() {
  return <SolucionesCorporativasView />
}
