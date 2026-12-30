import type {
  EntityType,
  FieldName,
} from "@/modules/media/domain/media-file.entity"
import {
  IdParamSchema,
  isObjectId,
  ObjectIdSchema,
} from "@/shared/application/validation/object-id.schema"
import z from "zod"

const entityTypeEnum = z.enum([
  "marca",
  "portada",
  "sede",
  "vehiculo",
  "unassigned",
])
const fieldNameEnum = z.enum([
  "imageUrl",
  "galeria[].imageUrl",
  "colores[].carColor",
])

export interface RegisterUploadedFileDto {
  fileKey: string
  fileUrl: string
  fileName: string
  fileSize: number
  fileType: string
  uploadedBy: string
}

export interface AssignMediaFileDto {
  mediaFileId: string
  entityType: EntityType
  entityId: string
  fieldName?: FieldName
}

export interface AssignManyMediaFilesDto {
  mediaFileIds: string[]
  entityType: EntityType
  entityId: string
  fieldName?: FieldName
}

export interface DeleteMediaFileDto {
  mediaFileId: string
}

export interface DeleteManyMediaFilesDto {
  mediaFileIds: string[]
}

export interface RenameMediaFileDto {
  mediaFileId: string
  fileName: string
}

export interface ListMediaFilesDto {
  entityType?: EntityType
  assigned?: boolean
  entityId?: string
  search?: string
  limit?: number
  offset?: number
}

export interface MediaFileResponseDto {
  id: string
  fileKey: string
  fileUrl: string
  fileName: string
  fileSize: number
  fileType: string
  entityType: EntityType
  entityId: string
  fieldName: FieldName
  uploadedBy: string
  createdAt: string
  updatedAt: string
}

export interface PaginatedMediaResponseDto {
  data: MediaFileResponseDto[]
  total: number
  limit: number
  offset: number
}

/** El `entityId` es un ObjectId salvo cuando la entidad es "unassigned". */
const entityIdRule = (
  data: { entityType: string; entityId: string },
  ctx: z.RefinementCtx
) => {
  if (data.entityType !== "unassigned" && !isObjectId(data.entityId)) {
    ctx.addIssue({
      code: "custom",
      path: ["entityId"],
      message: "ID de entidad inválido",
    })
  }
}

export const MediaIdSchema = IdParamSchema

export const EntityQuerySchema = z
  .object({
    entityType: entityTypeEnum,
    entityId: z.string().trim().min(1),
  })
  .superRefine(entityIdRule)

export const AssignSchema = z
  .object({
    mediaFileId: ObjectIdSchema,
    entityType: entityTypeEnum,
    entityId: z.string().trim(),
    fieldName: fieldNameEnum.optional(),
  })
  .superRefine(entityIdRule)

export const AssignManySchema = z
  .object({
    mediaFileIds: z.array(ObjectIdSchema).min(1),
    entityType: entityTypeEnum,
    entityId: z.string().trim(),
    fieldName: fieldNameEnum.optional(),
  })
  .superRefine(entityIdRule)

export const DeleteManySchema = z.object({
  mediaFileIds: z.array(ObjectIdSchema).min(1),
})

export const RenameSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
})
