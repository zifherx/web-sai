import { type LegalPageDTO } from "@/modules/legal/application/dto/legal.dto"
import { LegalMapper } from "@/modules/legal/application/legal.mapper"
import { type LegalSlug } from "@/modules/legal/domain/legal-page.entity"
import { LegalPageNotFoundError } from "@/modules/legal/domain/legal.errors"
import { type ILegalPageRepository } from "@/modules/legal/domain/legal-page.repository"

export class GetLegalPageUseCase {
  constructor(private readonly pages: ILegalPageRepository) {}

  async execute(slug: LegalSlug): Promise<LegalPageDTO> {
    const page = await this.pages.findBySlug(slug)
    if (!page) throw new LegalPageNotFoundError(slug)
    return LegalMapper.toPageDTO(page)
  }
}
