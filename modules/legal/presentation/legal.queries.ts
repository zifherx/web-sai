import {
  type PublicLegalPageDTO,
  type PublicLegalPromotionDetailDTO,
} from "@/modules/legal/application/dto/legal.dto"
import { type LegalSlug } from "@/modules/legal/domain/legal-page.entity"
import {
  LegalPageNotFoundError,
  LegalPromotionNotFoundError,
} from "@/modules/legal/domain/legal.errors"
import { legalFactory } from "@/modules/legal/infrastructure/legal.factory"
import { connectDB } from "@/shared/infrastructure/connection"
import { toPlain } from "@/shared/presentation/to-plain"
import "server-only"

/**
 * Lectura pública del contenido legal para RSC. Devuelve `null` cuando no hay
 * contenido publicado o la base no responde: la página decide el fallback
 * (constantes) y el sitio legal nunca cae por la BD.
 */
async function orNull<T>(
  label: string,
  run: () => Promise<T>
): Promise<T | null> {
  try {
    await connectDB()
    return toPlain(await run())
  } catch (err) {
    if (
      !(err instanceof LegalPageNotFoundError) &&
      !(err instanceof LegalPromotionNotFoundError)
    ) {
      console.error(`[legalQueries] ${label} falló:`, err)
    }
    return null
  }
}

export const legalQueries = {
  getPage: (slug: LegalSlug): Promise<PublicLegalPageDTO | null> =>
    orNull(`getPage(${slug})`, () =>
      legalFactory().getPublicPage.execute(slug)
    ),

  getPromotion: (slug: string): Promise<PublicLegalPromotionDetailDTO | null> =>
    orNull(`getPromotion(${slug})`, () =>
      legalFactory().getPublicPromotion.execute(slug)
    ),

  listPromotionSlugs: async (): Promise<string[]> =>
    (await orNull("listPromotionSlugs", () =>
      legalFactory().listPublicPromotionSlugs.execute()
    )) ?? [],
}
