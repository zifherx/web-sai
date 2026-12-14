import { LegalArticle } from "@/components/modules/(legal)/Legal-Article"
import { LEGAL_TERMINOS } from "@/constants"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"

export const metadata = buildPageMetadata({
  title: "Términos y Condiciones",
  description:
    "Términos y condiciones de uso del sitio web de Automotores Inka y de sus servicios de cotización, financiamiento y citas.",
  path: "/legal/terminos-condiciones",
})

export default function TerminosCondicionesPage() {
  return <LegalArticle page={LEGAL_TERMINOS} />
}
