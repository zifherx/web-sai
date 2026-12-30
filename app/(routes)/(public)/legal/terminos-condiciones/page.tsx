import { LegalArticle } from "@/components/legal/Legal-Article"
import { LegalDocument } from "@/components/legal/Legal-Document"
import { LEGAL_TERMINOS } from "@/constants"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"
import { legalQueries } from "@/modules/legal/presentation/legal.queries"
import { type Metadata } from "next"

export const revalidate = 300

const FALLBACK = {
  title: "Términos y Condiciones",
  description:
    "Términos y condiciones de uso del sitio web de Automotores Inka y de sus servicios de cotización, financiamiento y citas.",
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await legalQueries.getPage("terminos")
  return buildPageMetadata({
    ...FALLBACK,
    ...page?.seo,
    path: "/legal/terminos-condiciones",
  })
}

/** Contenido publicado desde el CMS; si no hay publicación, la constante. */
export default async function TerminosCondicionesPage() {
  const page = await legalQueries.getPage("terminos")
  if (!page) return <LegalArticle page={LEGAL_TERMINOS} />
  return <LegalDocument page={page} />
}
