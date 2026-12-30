import { LegalArticle } from "@/components/legal/Legal-Article"
import { LegalDocument } from "@/components/legal/Legal-Document"
import { LEGAL_ACCESIBILIDAD } from "@/constants"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"
import { legalQueries } from "@/modules/legal/presentation/legal.queries"
import { type Metadata } from "next"

export const revalidate = 300

const FALLBACK = {
  title: "Accesibilidad",
  description:
    "Política de accesibilidad web de Automotores Inka S.A.C.: compromisos y medidas para que todas las personas puedan usar nuestro sitio.",
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await legalQueries.getPage("accesibilidad")
  return buildPageMetadata({
    ...FALLBACK,
    ...page?.seo,
    path: "/legal/accesibilidad",
  })
}

/** Contenido publicado desde el CMS; si no hay publicación, la constante. */
export default async function AccesibilidadPage() {
  const page = await legalQueries.getPage("accesibilidad")
  if (!page) return <LegalArticle page={LEGAL_ACCESIBILIDAD} />
  return <LegalDocument page={page} />
}
