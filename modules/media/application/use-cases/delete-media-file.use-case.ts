import type { DeleteMediaFileDto } from "@/modules/media/application/dto/media.dto"
import {
  MediaFileInUseError,
  MediaFileNotFoundError,
} from "@/modules/media/domain/media.errors"
import type { IMediaRepository } from "@/modules/media/domain/media.repository"
import type { IStorageService } from "@/modules/media/domain/storage.port"

export class DeleteMediaFileUseCase {
  constructor(
    private readonly mediaRepository: IMediaRepository,
    private readonly storageService: IStorageService
  ) {}

  async execute(dto: DeleteMediaFileDto): Promise<void> {
    const mediaFile = await this.mediaRepository.findById(dto.mediaFileId)
    if (!mediaFile) {
      throw new MediaFileNotFoundError(dto.mediaFileId)
    }

    // Un archivo vinculado a un registro rompería su imagen en el sitio.
    if (mediaFile.isAssigned()) {
      throw new MediaFileInUseError(mediaFile.fileName, mediaFile.entityType)
    }

    // Primero eliminar del CDN, luego de la DB
    await this.storageService.deleteFile(mediaFile.fileKey)
    await this.mediaRepository.delete(mediaFile.id)
  }
}
