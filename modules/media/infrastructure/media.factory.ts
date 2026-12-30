import { AssignManyMediaFilesUseCase } from "@/modules/media/application/use-cases/assign-many-media-files.use-case"
import { AssignMediaFileUseCase } from "@/modules/media/application/use-cases/assign-media-file.use-case"
import { DeleteManyMediaFilesUseCase } from "@/modules/media/application/use-cases/delete-many-media-files.use-case"
import { DeleteMediaFileUseCase } from "@/modules/media/application/use-cases/delete-media-file.use-case"
import { GetMediaFilesByEntityUseCase } from "@/modules/media/application/use-cases/get-media-files-by-entity.use-case"
import { ListMediaFilesUseCase } from "@/modules/media/application/use-cases/list-media-files.use-case"
import { RegisterUploadedFileUseCase } from "@/modules/media/application/use-cases/register-uploaded-file.use-case"
import { RenameMediaFileUseCase } from "@/modules/media/application/use-cases/rename-media-file.use-case"
import { SyncMediaLibraryUseCase } from "@/modules/media/application/use-cases/sync-media-library.use-case"
import { MongooseMediaUsageScanner } from "@/modules/media/infrastructure/mongoose/mongoose-media-usage.scanner"
import { MongooseMediaRepository } from "@/modules/media/infrastructure/mongoose/mongoose-media.repository"
import { UploadThingCatalogService } from "@/modules/media/infrastructure/uploadthing/uploadthing-catalog.service"
import { UploadThingStorageService } from "@/modules/media/infrastructure/uploadthing/uploadthing-storage.service"

export function mediaFactory() {
  const repository = new MongooseMediaRepository()
  const storageService = new UploadThingStorageService()

  return {
    list: new ListMediaFilesUseCase(repository),
    getByEntity: new GetMediaFilesByEntityUseCase(repository),
    assign: new AssignMediaFileUseCase(repository),
    assignMany: new AssignManyMediaFilesUseCase(repository),
    delete: new DeleteMediaFileUseCase(repository, storageService),
    deleteMany: new DeleteManyMediaFilesUseCase(repository, storageService),
    create: new RegisterUploadedFileUseCase(repository),
    rename: new RenameMediaFileUseCase(repository, storageService),
    sync: new SyncMediaLibraryUseCase(
      repository,
      new UploadThingCatalogService(),
      new MongooseMediaUsageScanner()
    ),
  }
}
