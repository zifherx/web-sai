import { EmpresaView } from "@/app/(routes)/(public)/(nosotros)/nosotros/empresa/components/Empresa-View"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"

export const metadata = buildPageMetadata({
  title: "Nosotros",
  description:
    "Conoce Automotores Inka S.A.C., la red de concesionarios multimarca más grande del norte del Perú: nuestra historia, valores y compromiso con el cliente.",
  path: "/nosotros/empresa",
  image: {
    url: "/og/nosotros.jpg",
    width: 1200,
    height: 630,
    alt: "Cluster Automotores Inka — el más grande del norte del Perú",
  },
})

export default function EmpresaPage() {
  return <EmpresaView />
}
