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

export const ALL_LEGAL_PATHS: readonly string[] = LEGAL_SLUGS.map(legalPagePath)
