import { type ILegalPromotionRepository } from "@/modules/legal/domain/legal-promotion.repository"
import { type Clock, systemClock } from "@/shared/domain/ports/clock.port"

/** Slugs con página pública propia (para generateStaticParams y el sitemap). */
export class ListPublicLegalPromotionSlugsUseCase {
  constructor(
    private readonly promotions: ILegalPromotionRepository,
    private readonly clock: Clock = systemClock
  ) {}

  async execute(): Promise<string[]> {
    const now = this.clock()
    const promotions = await this.promotions.findActivePublished()
    return promotions
      .filter((p) => p.isPubliclyAccessibleAt(now))
      .map((p) => p.slug)
  }
}
