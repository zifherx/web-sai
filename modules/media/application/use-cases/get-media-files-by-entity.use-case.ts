import type { MediaFileResponseDto } from "@/modules/media/application/dto/media.dto"
import { MediaFileMapper } from "@/modules/media/application/media.mapper"
import type { EntityType } from "@/modules/media/domain/media-file.entity"
import { MediaDomainError } from "@/modules/media/domain/media.errors"
import type { IMediaRepository } from "@/modules/media/domain/media.repository"

export interface GetMediaFilesByEntityDto {
  entityType: EntityType
  entityId: string
}

export class GetMediaFilesByEntityUseCase {
  constructor(private readonly mediaRepository: IMediaRepository) {}

  async execute(
    dto: GetMediaFilesByEntityDto
  ): Promise<MediaFileResponseDto[]> {
    if (!dto.entityId?.trim()) {
      throw new MediaDomainError("entityId es requerido")
    }

    const files = await this.mediaRepository.findByEntity(
      dto.entityType,
      dto.entityId
    )

    return MediaFileMapper.toResponseDtoList(files)
  }
}
