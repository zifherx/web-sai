import { extractFileKey } from "@/modules/media/domain/value-objects/file-key"
import { MediaRecordModel } from "@/modules/media/infrastructure/mongoose/media-record.schema"
import type {
  IMediaLink,
  MediaEntityType,
  MediaFieldRef,
} from "@/shared/domain/ports/media-link.port"

const UNASSIGNED = { entityType: "unassigned", entityId: "", fieldName: "" }

/** Implementación del puerto `IMediaLink` sobre la colección `media_records`. */
export class MediaLinkAdapter implements IMediaLink {
  async syncField(
    ref: MediaFieldRef,
    previousUrl: string | null | undefined,
    nextUrl: string | null | undefined
  ): Promise<void> {
    const previousKey = extractFileKey(previousUrl)
    const nextKey = extractFileKey(nextUrl)
    try {
      if (previousKey && previousKey !== nextKey) {
        await MediaRecordModel.updateOne(
          {
            fileKey: previousKey,
            entityType: ref.entityType,
            entityId: ref.entityId,
          },
          { $set: UNASSIGNED }
        )
      }
      if (nextKey) await this.assign(ref, nextKey)
    } catch (error) {
      console.error("[MediaLink] no se pudo sincronizar la imagen:", error)
    }
  }

  async releaseEntity(
    entityType: MediaEntityType,
    entityId: string
  ): Promise<void> {
    try {
      await MediaRecordModel.updateMany(
        { entityType, entityId },
        { $set: UNASSIGNED }
      )
    } catch (error) {
      console.error("[MediaLink] no se pudo liberar la imagen:", error)
    }
  }

  private async assign(ref: MediaFieldRef, fileKey: string): Promise<void> {
    await MediaRecordModel.updateOne(
      { fileKey },
      {
        $set: {
          entityType: ref.entityType,
          entityId: ref.entityId,
          fieldName: ref.fieldName,
        },
      }
    )
  }
}
