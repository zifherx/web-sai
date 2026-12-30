import type { MediaFile } from "@/modules/media/domain/media-file.entity"
import { MediaFileNotFoundError } from "@/modules/media/domain/media.errors"
import type {
  FindManyFilters,
  IMediaRepository,
} from "@/modules/media/domain/media.repository"
import { MediaRecordModel } from "@/modules/media/infrastructure/mongoose/media-record.schema"
import { MongooseMediaMapper } from "@/modules/media/infrastructure/mongoose/mongoose-media.mapper"
import { escapeRegex } from "@/shared/infrastructure/mongoose/escape-regex"

export class MongooseMediaRepository implements IMediaRepository {
  // Queries
  async findById(id: string): Promise<MediaFile | null> {
    const doc = await MediaRecordModel.findById(id).lean()
    if (!doc) return null
    return MongooseMediaMapper.toDomain(doc)
  }

  async findByFileKey(fileKey: string): Promise<MediaFile | null> {
    const doc = await MediaRecordModel.findOne({ fileKey }).lean()
    if (!doc) return null
    return MongooseMediaMapper.toDomain(doc)
  }

  async findAllFileKeys(): Promise<Set<string>> {
    const docs = await MediaRecordModel.find()
      .select({ fileKey: 1, _id: 0 })
      .lean<{ fileKey: string }[]>()
    return new Set(docs.map((d) => d.fileKey))
  }

  async findMany(filters: FindManyFilters = {}): Promise<MediaFile[]> {
    const query = this.buildQuery(filters)
    const docs = await MediaRecordModel.find(query)
      .sort({ createdAt: -1 })
      .skip(filters.offset ?? 0)
      .limit(filters.limit ?? 50)
      .lean()
    return MongooseMediaMapper.toDomainList(docs)
  }

  async findByEntity(
    entityType: string,
    entityId: string
  ): Promise<MediaFile[]> {
    const docs = await MediaRecordModel.find({ entityType, entityId })
      .sort({ createdAt: -1 })
      .lean()
    return MongooseMediaMapper.toDomainList(docs)
  }

  async count(filters: FindManyFilters = {}): Promise<number> {
    const query = this.buildQuery(filters)
    return MediaRecordModel.countDocuments(query)
  }

  // Commands

  async save(mediaFile: MediaFile): Promise<MediaFile> {
    const props = mediaFile.toProps()
    const doc = await MediaRecordModel.create({
      fileKey: props.fileKey,
      fileUrl: props.fileUrl,
      fileName: props.fileName,
      fileSize: props.fileSize,
      fileType: props.fileType,
      entityType: props.entityType,
      entityId: props.entityId,
      fieldName: props.fieldName,
      uploadedBy: props.uploadedBy,
    })
    return MongooseMediaMapper.toDomain(doc.toObject())
  }

  async update(mediaFile: MediaFile): Promise<MediaFile> {
    const props = mediaFile.toProps()
    const doc = await MediaRecordModel.findByIdAndUpdate(
      props.id,
      {
        $set: {
          // Antes no se guardaba fileName: renombrar no persistía en la BD.
          fileName: props.fileName,
          entityType: props.entityType,
          entityId: props.entityId,
          fieldName: props.fieldName,
          updatedAt: props.updatedAt,
        },
      },
      { returnDocument: "after", runValidators: true }
    ).lean()

    if (!doc) throw new MediaFileNotFoundError(props.id)
    return MongooseMediaMapper.toDomain(doc)
  }

  async delete(id: string): Promise<void> {
    await MediaRecordModel.findByIdAndDelete(id)
  }

  async deleteMany(ids: string[]): Promise<void> {
    await MediaRecordModel.deleteMany({ _id: { $in: ids } })
  }

  // ─── Helpers privados ─────────────────────────────────────────────────────

  private buildQuery(filters: FindManyFilters): Record<string, unknown> {
    const query: Record<string, unknown> = {}

    if (filters.entityType) {
      query.entityType = filters.entityType
    } else if (filters.assigned !== undefined) {
      query.entityType = filters.assigned ? { $ne: "unassigned" } : "unassigned"
    }
    if (filters.entityId) {
      query.entityId = filters.entityId
    }
    if (filters.search) {
      // Escapado: el texto del usuario no debe interpretarse como regex.
      query.fileName = { $regex: escapeRegex(filters.search), $options: "i" }
    }
    return query
  }
}
