export type MediaEntityType = "marca" | "portada" | "sede" | "vehiculo"

export interface MediaFieldRef {
  entityType: MediaEntityType
  entityId: string
  fieldName: "imageUrl"
}

export interface IMediaLink {
  syncField(
    ref: MediaFieldRef,
    previousUrl: string | null | undefined,
    nextUrl: string | null | undefined
  ): Promise<void>
  releaseEntity(entityType: MediaEntityType, entityId: string): Promise<void>
}
