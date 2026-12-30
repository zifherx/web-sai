import type {
  EntityType,
  MediaFile,
} from "@/modules/media/domain/media-file.entity"

export interface FindManyFilters {
  entityType?: EntityType
  /** `true` = cualquier entidad distinta de "unassigned". */
  assigned?: boolean
  entityId?: string
  search?: string // búsqueda por fileName (insensible a mayúsculas)
  limit?: number
  offset?: number
}

export interface IMediaRepository {
  findById(id: string): Promise<MediaFile | null>
  findByFileKey(fileKey: string): Promise<MediaFile | null>
  /** Keys ya registradas (para la sincronización con el storage). */
  findAllFileKeys(): Promise<Set<string>>
  findMany(filters?: FindManyFilters): Promise<MediaFile[]>
  findByEntity(entityType: EntityType, entityId: string): Promise<MediaFile[]>
  count(filters?: FindManyFilters): Promise<number>
  save(mediaFile: MediaFile): Promise<MediaFile>
  update(mediaFile: MediaFile): Promise<MediaFile>
  delete(id: string): Promise<void>
  deleteMany(ids: string[]): Promise<void>
}
