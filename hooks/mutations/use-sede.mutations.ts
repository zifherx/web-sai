import { mediaKeys, sedeKeys } from "@/hooks/query-keys"
import { getApiErrorMessage } from "@/lib/http/api-error"
import { toastError, toastSuccess } from "@/lib/toast-helpers"
import { sedeService } from "@/services/sede.service"
import { type SedePayload } from "@/types/api.types"
import { useMutation, useQueryClient } from "@tanstack/react-query"

/** Al cambiar una sede también cambia qué imagen está "en uso" en la biblioteca. */
function useInvalidateSedes() {
  const qc = useQueryClient()
  return async () => {
    await qc.invalidateQueries({ queryKey: sedeKeys.all() })
    await qc.invalidateQueries({ queryKey: mediaKeys.all() })
  }
}

export function useCreateSede() {
  const invalidate = useInvalidateSedes()
  return useMutation({
    mutationFn: (payload: SedePayload) => sedeService.create(payload),
    onSuccess: async (sede) => {
      await invalidate()
      toastSuccess.generic("Sede creada", sede.name)
    },
    onError: (error) => {
      toastError.generic(
        getApiErrorMessage(error) ?? "No se pudo crear la sede"
      )
    },
  })
}

export function useUpdateSede() {
  const qc = useQueryClient()
  const invalidate = useInvalidateSedes()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<SedePayload> }) =>
      sedeService.update(id, data),
    onSuccess: async (updated) => {
      qc.setQueryData(sedeKeys.detail(updated.id), updated)
      await invalidate()
      toastSuccess.generic("Sede actualizada", updated.name)
    },
    onError: (error) => {
      toastError.generic(
        getApiErrorMessage(error) ?? "No se pudo actualizar la sede"
      )
    },
  })
}

/** Activar/desactivar: PATCH solo con `isActive` (ya no resetea otros campos). */
export function useToggleActiveSede() {
  const invalidate = useInvalidateSedes()
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      sedeService.update(id, { isActive }),
    onSuccess: async (updated) => {
      await invalidate()
      toastSuccess.generic(
        updated.isActive ? "Sede activada" : "Sede desactivada",
        updated.name
      )
    },
    onError: (error) => {
      toastError.generic(
        getApiErrorMessage(error) ?? "No se pudo cambiar el estado"
      )
    },
  })
}

export function useDeleteSede() {
  const qc = useQueryClient()
  const invalidate = useInvalidateSedes()
  return useMutation({
    mutationFn: (id: string) => sedeService.remove(id),
    onSuccess: async (_, id) => {
      qc.removeQueries({ queryKey: sedeKeys.detail(id) })
      await invalidate()
      toastSuccess.generic("Sede eliminada")
    },
    // El 409 (sede con citas, reclamos o usuarios) lo muestra el diálogo.
  })
}
