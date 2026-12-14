import type { SedeResponseDTO } from "@/modules/sede/application/dtos/sede.dto"
import { SedeMapper } from "@/modules/sede/application/sede.mapper"
import { SedeNotFoundError } from "@/modules/sede/domain/sede.errors"
import type { ISedeRepository } from "@/modules/sede/domain/sede.repository"

export class GetSedeBySlugUseCase {
  constructor(private readonly repository: ISedeRepository) {}

  async execute(slug: string): Promise<SedeResponseDTO> {
    const item = await this.repository.findBySlug(slug)
    if (!item) throw new SedeNotFoundError(slug)
    return SedeMapper.toDTO(item)
  }
}
