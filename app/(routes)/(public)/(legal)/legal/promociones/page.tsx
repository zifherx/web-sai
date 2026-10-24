import { LegalArticle } from "@/components/modules/(legal)/Legal-Article"
import { LEGAL_PROMOCIONES } from "@/constants"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"

export const metadata = buildPageMetadata({
  title: "Bases Legales de Promociones",
  description:
    "Bases, condiciones y vigencia de las promociones y sorteos activos de Automotores Inka.",
  path: "/legal/promociones",
})

export default function PromocionesPage() {
  return <LegalArticle page={LEGAL_PROMOCIONES} />
}
