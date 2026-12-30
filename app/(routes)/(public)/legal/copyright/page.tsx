import { LegalArticle } from "@/components/legal/Legal-Article"
import { LegalDocument } from "@/components/legal/Legal-Document"
import { LEGAL_COPYRIGHT } from "@/constants"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"
import { legalQueries } from "@/modules/legal/presentation/legal.queries"
import { type Metadata } from "next"

export const revalidate = 300

const FALLBACK = {
  title: "Propiedad Intelectual",
  description:
    "Política de propiedad intelectual y derechos de autor sobre los contenidos, marcas e imágenes del sitio de Automotores Inka.",
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await legalQueries.getPage("copyright")
  return buildPageMetadata({
    ...FALLBACK,
    ...page?.seo,
    path: "/legal/copyright",
  })
}

/** Contenido publicado desde el CMS; si no hay publicación, la constante. */
export default async function CopyrightPage() {
  const page = await legalQueries.getPage("copyright")
  if (!page) return <LegalArticle page={LEGAL_COPYRIGHT} />
  return <LegalDocument page={page} />
}
