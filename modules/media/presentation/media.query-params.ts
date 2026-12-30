import type { ListMediaFilesDto } from "@/modules/media/application/dto/media.dto"
import type { EntityType } from "@/modules/media/domain/media-file.entity"

const VALID_ENTITY_TYPES: EntityType[] = [
  "marca",
  "portada",
  "sede",
  "vehiculo",
  "unassigned",
]

export function parseMediaQueryParams(
  searchParams: URLSearchParams
): ListMediaFilesDto {
  const entityTypeRaw = searchParams.get("entityType")
  const entityId = searchParams.get("entityId") ?? undefined
  const search = searchParams.get("search") ?? undefined
  const limit = Number(searchParams.get("limit") ?? "50")
  const offset = Number(searchParams.get("offset") ?? "0")
  const assignedRaw = searchParams.get("assigned")
  const assigned =
    assignedRaw === "true" ? true : assignedRaw === "false" ? false : undefined

  const entityType =
    entityTypeRaw && VALID_ENTITY_TYPES.includes(entityTypeRaw as EntityType)
      ? (entityTypeRaw as EntityType)
      : undefined

  return {
    entityType,
    assigned,
    entityId,
    search,
    limit: isNaN(limit) || limit < 1 ? 50 : limit,
    offset: isNaN(offset) || offset < 0 ? 0 : offset,
  }
}
