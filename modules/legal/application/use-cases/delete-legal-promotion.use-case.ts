import { type LegalPromotionSummaryDTO } from "@/modules/legal/application/dto/legal.dto"
import { promotionPublicPaths } from "@/modules/legal/application/legal-public-paths"
import { LegalMapper } from "@/modules/legal/application/legal.mapper"
import { type ILegalPromotionRepository } from "@/modules/legal/domain/legal-promotion.repository"
import { LegalPromotionNotFoundError } from "@/modules/legal/domain/legal.errors"
import { type Clock, systemClock } from "@/shared/domain/ports/clock.port"
import { type IContentCache } from "@/shared/domain/ports/content-cache.port"

export class DeleteLegalPromotionUseCase {
  constructor(
    private readonly promotions: ILegalPromotionRepository,
    private readonly cache: IContentCache,
    private readonly clock: Clock = systemClock
  ) {}

  async execute(id: string): Promise<LegalPromotionSummaryDTO> {
    const deleted = await this.promotions.delete(id)
    if (!deleted) throw new LegalPromotionNotFoundError(id)

    if (deleted.versioned.published) {
      this.cache.invalidatePaths(promotionPublicPaths(deleted.slug))
    }
    return LegalMapper.toPromotionSummaryDTO(deleted, this.clock())
  }
}
