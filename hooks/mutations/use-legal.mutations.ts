import { legalKeys } from "@/hooks/query-keys"
import { toastError, toastSuccess } from "@/lib/toast-helpers"
import {
  useMutation,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query"

interface ApiErrorShape {
  response?: { status?: number; data?: { message?: string } }
}

export function legalApiError(error: unknown): {
  status?: number
  message?: string
} {
  const response = (error as ApiErrorShape | null)?.response
  return { status: response?.status, message: response?.data?.message }
}

interface LegalActionOptions<TVars> {
  /** Mensaje de éxito; `null` para no mostrar toast. */
  success: string | null
  /** Queries a refrescar tras el éxito y también tras un 409. */
  invalidate: (vars: TVars) => QueryKey[]
  fallbackError: string
}

/**
 * Mutación del CMS Legal con el manejo común:
 * - 409 (`VersionConflictError` o slug duplicado): avisa y recarga los datos.
 * - Otros errores: muestra el mensaje del backend.
 */
export function useLegalAction<TVars, TData>(
  mutationFn: (vars: TVars) => Promise<TData>,
  { success, invalidate, fallbackError }: LegalActionOptions<TVars>
) {
  const queryClient = useQueryClient()
  const refresh = (vars: TVars) =>
    Promise.all(
      [...invalidate(vars), legalKeys.pages(), legalKeys.promotions()].map(
        (queryKey) => queryClient.invalidateQueries({ queryKey })
      )
    )

  return useMutation({
    mutationFn,
    onSuccess: async (_data, vars) => {
      await refresh(vars)
      if (success) toastSuccess.generic(success)
    },
    onError: async (error, vars) => {
      const { status, message } = legalApiError(error)
      if (status === 409) {
        toastError.generic(
          message ??
            "Otro usuario guardó cambios mientras editabas. Se recargó la última versión."
        )
        await refresh(vars)
        return
      }
      toastError.generic(message ?? fallbackError)
    },
  })
}
