import { type PublicLegalPromotionDetailDTO } from "@/modules/legal/application/dto/legal.dto"
import { LegalMapper } from "@/modules/legal/application/legal.mapper"
import { type ILegalPromotionRepository } from "@/modules/legal/domain/legal-promotion.repository"
import { LegalPromotionNotFoundError } from "@/modules/legal/domain/legal.errors"
import { type Clock, systemClock } from "@/shared/domain/ports/clock.port"

/** Detalle público de una campaña por slug (B3); incluye las vencidas (B4). */
export class GetPublicLegalPromotionUseCase {
  constructor(
    private readonly promotions: ILegalPromotionRepository,
    private readonly clock: Clock = systemClock
  ) {}

  async execute(slug: string): Promise<PublicLegalPromotionDetailDTO> {
    const now = this.clock()
    const promotion = await this.promotions.findBySlug(slug)
    const publication = promotion?.versioned.published
    if (!promotion || !publication || !promotion.isPubliclyAccessibleAt(now)) {
      throw new LegalPromotionNotFoundError(slug)
    }
    return LegalMapper.toPublicPromotionDetailDTO(promotion, publication, now)
  }
}
