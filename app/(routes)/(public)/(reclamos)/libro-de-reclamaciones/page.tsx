import { LibroReclamacionesView } from "@/app/(routes)/(public)/(reclamos)/libro-de-reclamaciones/components/Libro-Reclamaciones-View"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"

export const metadata = buildPageMetadata({
  title: "Libro de Reclamaciones",
  description:
    "Registra tu reclamo o queja de forma digital. Automotores Inka garantiza tu derecho como consumidor conforme a la Ley N° 29571.",
  path: "/libro-de-reclamaciones",
  noindex: true,
})

export default function LibroDeReclamacionesPage() {
  return <LibroReclamacionesView />
}
