import {
  type LegalPromotionDTO,
  type UpdateLegalPromotionSettingsDTO,
} from "@/modules/legal/application/dto/legal.dto"
import { promotionPublicPaths } from "@/modules/legal/application/legal-public-paths"
import { LegalMapper } from "@/modules/legal/application/legal.mapper"
import { LegalPromotionEntity } from "@/modules/legal/domain/legal-promotion.entity"
import { type ILegalPromotionRepository } from "@/modules/legal/domain/legal-promotion.repository"
import { LegalPromotionNotFoundError } from "@/modules/legal/domain/legal.errors"
import { type Clock, systemClock } from "@/shared/domain/ports/clock.port"
import { type IContentCache } from "@/shared/domain/ports/content-cache.port"

export class UpdateLegalPromotionSettingsUseCase {
  constructor(
    private readonly promotions: ILegalPromotionRepository,
    private readonly cache: IContentCache,
    private readonly clock: Clock = systemClock
  ) {}

  async execute(
    id: string,
    dto: UpdateLegalPromotionSettingsDTO
  ): Promise<LegalPromotionDTO> {
    LegalPromotionEntity.assertValidRange(dto.validFrom, dto.validTo)

    const updated = await this.promotions.updateSettings(id, dto)
    if (!updated) throw new LegalPromotionNotFoundError(id)

    if (updated.versioned.published) {
      this.cache.invalidatePaths(promotionPublicPaths(updated.slug))
    }
    return LegalMapper.toPromotionDTO(updated, this.clock())
  }
}
