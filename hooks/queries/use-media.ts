import { mediaKeys } from "@/hooks/query-keys"
import { mediaService } from "@/services/media.service"
import { type IMediaFilters } from "@/types"
import { keepPreviousData, useQuery } from "@tanstack/react-query"

export function useMediaFiles(filters?: IMediaFilters, enabled = true) {
  return useQuery({
    queryKey: mediaKeys.list(filters),
    queryFn: () => mediaService.list(filters),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 30,
    enabled,
  })
}

export function useMediaByEntity(entityType: string, entityId: string) {
  return useQuery({
    queryKey: mediaKeys.byEntity(entityType, entityId),
    queryFn: () => mediaService.getByEntity(entityType, entityId),
    enabled: Boolean(entityType && entityId),
  })
}
