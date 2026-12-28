import type {
  AssignMediaFileDto,
  MediaFileResponseDto,
} from "@/modules/media/application/dto/media.dto"
import { MediaFileMapper } from "@/modules/media/application/media.mapper"
import { MediaFileNotFoundError } from "@/modules/media/domain/media.errors"
import type { IMediaRepository } from "@/modules/media/domain/media.repository"
import { EntityAssignment } from "@/modules/media/domain/value-objects/entity-assignment"

export class AssignMediaFileUseCase {
  constructor(private readonly mediaRepository: IMediaRepository) {}

  async execute(dto: AssignMediaFileDto): Promise<MediaFileResponseDto> {
    const mediaFile = await this.mediaRepository.findById(dto.mediaFileId)
    if (!mediaFile) throw new MediaFileNotFoundError(dto.mediaFileId)

    const assignment = EntityAssignment.create(
      dto.entityType,
      dto.entityId,
      dto.fieldName
    )

    const updated = mediaFile.assign(
      assignment.entityType,
      assignment.entityId,
      assignment.fieldName
    )

    const saved = await this.mediaRepository.update(updated)
    return MediaFileMapper.toResponseDto(saved)
  }
}
