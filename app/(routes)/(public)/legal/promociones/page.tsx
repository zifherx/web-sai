import { LegalArticle } from "@/components/legal/Legal-Article"
import { LegalDocument } from "@/components/legal/Legal-Document"
import { LEGAL_PROMOCIONES } from "@/constants"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"
import { legalQueries } from "@/modules/legal/presentation/legal.queries"
import { type Metadata } from "next"

export const revalidate = 300

const FALLBACK = {
  title: "Bases Legales de Promociones",
  description:
    "Bases, condiciones y vigencia de las promociones y sorteos activos de Automotores Inka.",
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await legalQueries.getPage("promociones")
  return buildPageMetadata({
    ...FALLBACK,
    ...page?.seo,
    path: "/legal/promociones",
  })
}

/** Contenido publicado desde el CMS; si no hay publicación, la constante. */
export default async function PromocionesPage() {
  const page = await legalQueries.getPage("promociones")
  if (!page) return <LegalArticle page={LEGAL_PROMOCIONES} />
  return (
    <LegalDocument
      page={page}
      fallbackVehicleNotes={LEGAL_PROMOCIONES.subsections?.find(
        (sub) => sub.id === "catalogo-vehicular-legal"
      )}
    />
  )
}
