import { LegalArticle } from "@/components/legal/Legal-Article"
import { LegalPromotionDocument } from "@/components/legal/Legal-Document"
import {
  LEGAL_PREVENTA_MONJARO,
  LEGAL_SORTEO_NAVIDAD_2026_POSVENTA,
} from "@/constants"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"
import { legalQueries } from "@/modules/legal/presentation/legal.queries"
import { type ILegalPage } from "@/types"
import { type Metadata } from "next"
import { notFound } from "next/navigation"

export const revalidate = 300

type Params = { params: Promise<{ slug: string }> }

const LEGACY_PAGES: Record<
  string,
  { page: ILegalPage; title: string; description: string }
> = {
  "sorteo-geely-monjaro": {
    page: LEGAL_PREVENTA_MONJARO,
    title: "Preventa Geely Monjaro EM-i 2027: Bases Legales",
    description:
      "Términos, condiciones y vigencia de la campaña Preventa Geely Monjaro EM-i 2027 en Automotores Inka.",
  },
  "sorteo-navidad-en-marcha": {
    page: LEGAL_SORTEO_NAVIDAD_2026_POSVENTA,
    title: "Sorteo Navidad en Marcha: Bases Legales",
    description:
      "Términos, condiciones, premios y vigencia del sorteo «Navidad en Marcha» de Posventa de Automotores Inka (del 01 al 31 de diciembre de 2026).",
  },
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const slugs = new Set([
    // ...Object.keys(LEGACY_PAGES),
    ...(await legalQueries.listPromotionSlugs()),
  ])
  return [...slugs].map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const path = `/legal/promociones/${slug}` as const
  const promotion = await legalQueries.getPromotion(slug)
  if (promotion) {
    return buildPageMetadata({
      title: promotion.seo?.title ?? `${promotion.title}: Bases Legales`,
      description:
        promotion.seo?.description ??
        `Bases, condiciones y vigencia de la campaña ${promotion.title} de Automotores Inka.`,
      path,
    })
  }
  const legacy = LEGACY_PAGES[slug]
  if (legacy) {
    return buildPageMetadata({
      title: legacy.title,
      description: legacy.description,
      path,
    })
  }
  return { title: "Promoción no encontrada", robots: { index: false } }
}

export default async function LegalPromotionPage({ params }: Params) {
  const { slug } = await params
  const promotion = await legalQueries.getPromotion(slug)
  if (promotion) return <LegalPromotionDocument promotion={promotion} />

  const legacy = LEGACY_PAGES[slug]
  if (legacy) return <LegalArticle page={legacy.page} />
  notFound()
}
