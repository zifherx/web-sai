import {
  AssignManySchema,
  AssignSchema,
  DeleteManySchema,
  EntityQuerySchema,
  MediaIdSchema,
  RenameSchema,
} from "@/modules/media/application/dtos/media.dto"
import { type EntityType } from "@/modules/media/domain/entities/media-file.entity"
import { mediaFactory } from "@/modules/media/factories/media.factory"
import { parseMediaQueryParams } from "@/modules/media/helpers/parse-media-query-params.helper"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { type RouteContext } from "@/shared/presentation/http/route-context"
import { type NextRequest } from "next/server"

type IdContext = RouteContext<{ id: string }>

/**
 * Todos los endpoints de media son exclusivos del CMS.
 * `apiHandler` resuelve la sesión, aplica rate limit (GET → cms-read,
 * mutaciones → authenticated), valida el permiso `media:*` y conecta a Mongo.
 * Sin sesión → 401 · sin permiso → 403.
 */

/**
 * GET /api/media
 * Lista archivos con filtros y paginación.
 */
export function listMediaFilesHandler(req: NextRequest) {
  return apiHandler(req, { access: { media: ["read"] } }, async () => {
    const dto = parseMediaQueryParams(req.nextUrl.searchParams)
    const data = await mediaFactory().list.execute(dto)
    return ResponseFactory.success(data, "Archivos de media obtenidos")
  })
}

/**
 * GET /api/media/entity?entityType=vehiculo&entityId=<ObjectId>
 * Archivos asociados a una entidad concreta.
 */
export function getMediaByEntityHandler(req: NextRequest) {
  return apiHandler(req, { access: { media: ["read"] } }, async () => {
    const { entityType, entityId } = EntityQuerySchema.parse(
      Object.fromEntries(req.nextUrl.searchParams)
    )
    const data = await mediaFactory().getByEntity.execute({
      entityType: entityType as EntityType,
      entityId,
    })
    return ResponseFactory.success(data, "Archivos de entidad obtenidos")
  })
}

/**
 * POST /api/media/assign
 * Asigna un MediaFile a una entidad.
 */
export function assignMediaFileHandler(req: NextRequest) {
  return apiHandler(req, { access: { media: ["update"] } }, async () => {
    const body = AssignSchema.parse(await req.json())
    const data = await mediaFactory().assign.execute({
      mediaFileId: body.mediaFileId,
      entityType: body.entityType as EntityType,
      entityId: body.entityId,
      fieldName: body.fieldName,
    })
    return ResponseFactory.success(data, "Archivo asignado correctamente")
  })
}

/**
 * POST /api/media/bulk/assign
 * Asignación masiva de archivos a una entidad.
 */
export function assignManyMediaFilesHandler(req: NextRequest) {
  return apiHandler(req, { access: { media: ["update"] } }, async () => {
    const body = AssignManySchema.parse(await req.json())
    const data = await mediaFactory().assignMany.execute({
      mediaFileIds: body.mediaFileIds,
      entityType: body.entityType as EntityType,
      entityId: body.entityId,
      fieldName: body.fieldName,
    })
    return ResponseFactory.success(data, "Archivos asignados correctamente")
  })
}

/**
 * DELETE /api/media/[id]
 * Elimina un archivo del CDN y de MongoDB.
 */
export function deleteMediaFileHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(req, { access: { media: ["delete"] } }, async () => {
    const { id } = MediaIdSchema.parse(await ctx.params)
    await mediaFactory().delete.execute({ mediaFileId: id })
    return ResponseFactory.success(null, "Archivo eliminado correctamente")
  })
}

/**
 * DELETE /api/media/bulk/delete
 * Eliminación batch (una sola llamada a UploadThing).
 */
export function deleteManyMediaFilesHandler(req: NextRequest) {
  return apiHandler(req, { access: { media: ["delete"] } }, async () => {
    const body = DeleteManySchema.parse(await req.json())
    await mediaFactory().deleteMany.execute({ mediaFileIds: body.mediaFileIds })
    return ResponseFactory.success(null, "Archivos eliminados correctamente")
  })
}

/**
 * PATCH /api/media/[id]/rename
 * Renombra un archivo en UploadThing y sincroniza Mongo.
 */
export function renameMediaFileHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(req, { access: { media: ["update"] } }, async () => {
    const { id } = MediaIdSchema.parse(await ctx.params)
    const body = RenameSchema.parse(await req.json())
    const data = await mediaFactory().rename.execute({
      mediaFileId: id,
      fileName: body.fileName,
    })
    return ResponseFactory.success(data, "Archivo renombrado correctamente")
  })
}
