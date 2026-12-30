import { mediaKeys } from "@/hooks/query-keys"
import { getApiErrorMessage } from "@/lib/http/api-error"
import { mediaService } from "@/services/media.service"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

function useInvalidateMedia() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: mediaKeys.all() })
}

export function useAssignMediaFile() {
  const invalidate = useInvalidateMedia()
  return useMutation({
    mutationFn: mediaService.assign,
    onSuccess: async () => {
      await invalidate()
      toast.success("Imagen asignada correctamente")
    },
    onError: (error) => {
      toast.error("No se pudo asignar la imagen", {
        description: getApiErrorMessage(error),
      })
    },
  })
}

export function useDeleteMediaFile() {
  const invalidate = useInvalidateMedia()
  return useMutation({
    mutationFn: mediaService.remove,
    onSuccess: async () => {
      await invalidate()
      toast.success("Archivo eliminado")
    },
    onError: (error) => {
      toast.error("No se pudo eliminar el archivo", {
        description: getApiErrorMessage(error),
      })
    },
  })
}

export function useRenameMediaFile() {
  const invalidate = useInvalidateMedia()
  return useMutation({
    mutationFn: ({ id, fileName }: { id: string; fileName: string }) =>
      mediaService.rename(id, fileName),
    onSuccess: async () => {
      await invalidate()
      toast.success("Archivo renombrado")
    },
    onError: (error) => {
      toast.error("No se pudo renombrar el archivo", {
        description: getApiErrorMessage(error),
      })
    },
  })
}

export function useSyncMediaLibrary() {
  const invalidate = useInvalidateMedia()
  return useMutation({
    mutationFn: mediaService.sync,
    onSuccess: async (result) => {
      await invalidate()
      toast.success("Biblioteca sincronizada", {
        description: `${result.importados} importados · ${result.vinculados} vinculados · ${result.enStorage} en UploadThing`,
      })
    },
    onError: (error) => {
      toast.error("No se pudo sincronizar con UploadThing", {
        description: getApiErrorMessage(error),
      })
    },
  })
}

/** Refresca la biblioteca después de una subida (la registra el servidor). */
export function useRefreshMediaAfterUpload() {
  return useInvalidateMedia()
}
