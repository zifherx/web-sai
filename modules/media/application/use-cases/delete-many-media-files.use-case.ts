import type { DeleteManyMediaFilesDto } from "@/modules/media/application/dto/media.dto"
import {
  MediaFileInUseError,
  MediaFileNotFoundError,
} from "@/modules/media/domain/media.errors"
import type { IMediaRepository } from "@/modules/media/domain/media.repository"
import type { IStorageService } from "@/modules/media/domain/storage.port"

export class DeleteManyMediaFilesUseCase {
  constructor(
    private readonly mediaRepository: IMediaRepository,
    private readonly storageService: IStorageService
  ) {}

  async execute(dto: DeleteManyMediaFilesDto): Promise<void> {
    // Verificar existencia de todos antes de eliminar
    const mediaFiles = await Promise.all(
      dto.mediaFileIds.map(async (id) => {
        const file = await this.mediaRepository.findById(id)
        if (!file) throw new MediaFileNotFoundError(id)
        return file
      })
    )

    const enUso = mediaFiles.find((f) => f.isAssigned())
    if (enUso) throw new MediaFileInUseError(enUso.fileName, enUso.entityType)

    const fileKeys = mediaFiles.map((f) => f.fileKey)

    // Una sola llamada batch a UploadThing
    await this.storageService.deleteFiles(fileKeys)

    // Una sola llamada batch a MongoDB
    await this.mediaRepository.deleteMany(mediaFiles.map((f) => f.id))
  }
}
