import type {
  SedeResponseDTO,
  UpdateSedeDTO,
} from "@/modules/sede/application/dto/sede.dto"
import { SedeMapper } from "@/modules/sede/application/sede.mapper"
import {
  SedeAlreadyExistsError,
  SedeNotFoundError,
} from "@/modules/sede/domain/sede.errors"
import {
  type ISedeRepository,
  SEDE_PUBLIC_PATHS,
} from "@/modules/sede/domain/sede.repository"
import type { IContentCache } from "@/shared/domain/ports/content-cache.port"
import type { IMediaLink } from "@/shared/domain/ports/media-link.port"

export class UpdateSedeUseCase {
  constructor(
    private readonly repository: ISedeRepository,
    private readonly media: IMediaLink,
    private readonly cache: IContentCache
  ) {}

  async execute(id: string, dto: UpdateSedeDTO): Promise<SedeResponseDTO> {
    const actual = await this.repository.findById(id)
    if (!actual) throw new SedeNotFoundError(id)

    if (dto.slug && dto.slug !== actual.slug) {
      const existing = await this.repository.findBySlug(dto.slug)
      if (existing && existing.id !== id) {
        throw new SedeAlreadyExistsError(dto.slug)
      }
    }

    const updated = await this.repository.update(id, dto)
    if (!updated) throw new SedeNotFoundError(id)

    if (dto.imageUrl !== undefined) {
      await this.media.syncField(
        { entityType: "sede", entityId: id, fieldName: "imageUrl" },
        actual.imageUrl,
        updated.imageUrl
      )
    }
    this.cache.invalidatePaths(SEDE_PUBLIC_PATHS)

    return SedeMapper.toDTO(updated)
  }
}
