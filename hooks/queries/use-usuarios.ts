import { usuarioKeys } from "@/hooks/query-keys"
import { rolesService, usuariosService } from "@/services/usuarios.service"
import { useQuery } from "@tanstack/react-query"

export function useUsuarios() {
  return useQuery({
    queryKey: usuarioKeys.all(),
    queryFn: usuariosService.getAll,
    staleTime: 1000 * 60,
  })
}

export function useRoles(enabled = true) {
  return useQuery({
    queryKey: usuarioKeys.roles(),
    queryFn: rolesService.getAll,
    staleTime: 1000 * 60,
    enabled,
  })
}
