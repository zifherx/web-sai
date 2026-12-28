import {
  type MediaFileResponseDto,
  type RenameMediaFileDto,
} from "@/modules/media/application/dto/media.dto"
import { MediaFileMapper } from "@/modules/media/application/media.mapper"
import { MediaFileNotFoundError } from "@/modules/media/domain/media.errors"
import { type IMediaRepository } from "@/modules/media/domain/media.repository"
import { type IStorageService } from "@/modules/media/domain/storage.port"

export class RenameMediaFileUseCase {
  constructor(
    private readonly mediaRepository: IMediaRepository,
    private readonly storageService: IStorageService
  ) {}

  async execute(dto: RenameMediaFileDto): Promise<MediaFileResponseDto> {
    const mediaFile = await this.mediaRepository.findById(dto.mediaFileId)
    if (!mediaFile) throw new MediaFileNotFoundError(dto.mediaFileId)

    await this.storageService.renameFile(mediaFile.fileKey, dto.fileName)

    const renamed = mediaFile.rename(dto.fileName)
    const saved = await this.mediaRepository.update(renamed)
    return MediaFileMapper.toResponseDto(saved)
  }
}
