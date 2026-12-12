import { LegalArticle } from "@/components/modules/(legal)/Legal-Article"
import { LEGAL_ACCESIBILIDAD } from "@/constants"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"

export const metadata = buildPageMetadata({
  title: "Accesibilidad",
  description:
    "Política de accesibilidad web de Automotores Inka S.A.C.: compromisos y medidas para que todas las personas puedan usar nuestro sitio.",
  path: "/legal/accesibilidad",
})

export default function AccesibilidadPage() {
  return <LegalArticle page={LEGAL_ACCESIBILIDAD} />
}
