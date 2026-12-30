import {
  LEGAL_SLUGS,
  type LegalSlug,
} from "@/modules/legal/domain/legal-page.entity"

const LEGAL_PAGE_PATHS: Record<LegalSlug, string> = {
  accesibilidad: "/legal/accesibilidad",
  copyright: "/legal/copyright",
  promociones: "/legal/promociones",
  terminos: "/legal/terminos-condiciones",
}

export const legalPagePath = (slug: LegalSlug): string => LEGAL_PAGE_PATHS[slug]

export const LEGAL_PROMOTIONS_PATH = legalPagePath("promociones")

export const SITEMAP_PATH = "/sitemap.xml"

export const ALL_LEGAL_PATHS: readonly string[] = LEGAL_SLUGS.map(legalPagePath)

export const legalPromotionPath = (slug: string): string =>
  `${LEGAL_PROMOTIONS_PATH}/${slug}`

/** Rutas públicas que cambian cuando cambia una campaña publicada. */
export const promotionPublicPaths = (slug: string): string[] => [
  LEGAL_PROMOTIONS_PATH,
  legalPromotionPath(slug),
  SITEMAP_PATH,
]
