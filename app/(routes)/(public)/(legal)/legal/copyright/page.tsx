import { LegalArticle } from "@/components/modules/(legal)/Legal-Article"
import { LEGAL_COPYRIGHT } from "@/constants"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"

export const metadata = buildPageMetadata({
  title: "Propiedad Intelectual",
  description:
    "Política de propiedad intelectual y derechos de autor sobre los contenidos, marcas e imágenes del sitio de Automotores Inka.",
  path: "/legal/copyright",
})

export default function CopyrightPage() {
  return <LegalArticle page={LEGAL_COPYRIGHT} />
}
