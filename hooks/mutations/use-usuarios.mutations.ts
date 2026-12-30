import { usuarioKeys } from "@/hooks/query-keys"
import { getApiErrorMessage, getApiStatus } from "@/lib/http/api-error"
import { toastError, toastSuccess } from "@/lib/toast-helpers"
import { rolesService, usuariosService } from "@/services/usuarios.service"
import { useMutation, useQueryClient } from "@tanstack/react-query"

/** Usuarios y roles se invalidan juntos: el listado de roles muestra cuántos usuarios tiene cada uno. */
function useInvalidateUsuarios() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: usuarioKeys.all() })
}

export function useCreateUsuario() {
  const invalidate = useInvalidateUsuarios()
  return useMutation({
    mutationFn: usuariosService.create,
    onSuccess: async () => {
      await invalidate()
      toastSuccess.usuario()
    },
    onError: (error) => {
      toastError.generic(
        getApiErrorMessage(error) ?? "No se pudo crear el usuario"
      )
    },
  })
}

export function useUpdateUsuario() {
  const invalidate = useInvalidateUsuarios()
  return useMutation({
    mutationFn: usuariosService.update,
    onSuccess: async () => {
      await invalidate()
      toastSuccess.generic("Usuario actualizado")
    },
    onError: (error) => {
      toastError.generic(
        getApiErrorMessage(error) ?? "No se pudo actualizar el usuario"
      )
    },
  })
}

export function useCreateRol() {
  const invalidate = useInvalidateUsuarios()
  return useMutation({
    mutationFn: rolesService.create,
    onSuccess: async () => {
      await invalidate()
      toastSuccess.generic("Rol creado")
    },
    onError: (error) => {
      toastError.generic(getApiErrorMessage(error) ?? "No se pudo crear el rol")
    },
  })
}

export function useUpdateRol() {
  const invalidate = useInvalidateUsuarios()
  return useMutation({
    mutationFn: rolesService.update,
    onSuccess: async () => {
      await invalidate()
      toastSuccess.generic("Permisos guardados")
    },
    onError: async (error) => {
      if (getApiStatus(error) === 409) await invalidate()
      toastError.generic(
        getApiErrorMessage(error) ?? "No se pudo guardar el rol"
      )
    },
  })
}

export function useDeleteRol() {
  const invalidate = useInvalidateUsuarios()
  return useMutation({
    mutationFn: rolesService.remove,
    onSuccess: async () => {
      await invalidate()
      toastSuccess.generic("Rol eliminado")
    },
    onError: (error) => {
      toastError.generic(
        getApiErrorMessage(error) ?? "No se pudo eliminar el rol"
      )
    },
  })
}
