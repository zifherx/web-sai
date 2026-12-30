import { httpClient } from "@/lib/http/axios.client"
import {
  type APIResponse,
  type CreateRolPayload,
  type CreateUsuarioPayload,
  type Rol,
  type UpdateRolPayload,
  type UpdateUsuarioPayload,
  type UsuarioItem,
} from "@/types"

export const usuariosService = {
  getAll: async (): Promise<UsuarioItem[]> => {
    const { data } =
      await httpClient.get<APIResponse<UsuarioItem[]>>("/auth/usuarios")
    return data.data
  },

  create: async (payload: CreateUsuarioPayload): Promise<UsuarioItem> => {
    const { data } = await httpClient.post<
      APIResponse<{ usuario: UsuarioItem }>
    >("/auth/usuarios", payload)
    return data.data.usuario
  },

  update: async ({
    id,
    ...payload
  }: UpdateUsuarioPayload & { id: string }): Promise<UsuarioItem> => {
    const { data } = await httpClient.patch<APIResponse<UsuarioItem>>(
      `/auth/usuarios/${id}`,
      payload
    )
    return data.data
  },
}

export const rolesService = {
  getAll: async (): Promise<Rol[]> => {
    const { data } = await httpClient.get<APIResponse<Rol[]>>("/auth/roles")
    return data.data
  },

  create: async (payload: CreateRolPayload): Promise<Rol> => {
    const { data } = await httpClient.post<APIResponse<Rol>>(
      "/auth/roles",
      payload
    )
    return data.data
  },

  update: async ({
    key,
    ...payload
  }: UpdateRolPayload & { key: string }): Promise<Rol> => {
    const { data } = await httpClient.patch<APIResponse<Rol>>(
      `/auth/roles/${encodeURIComponent(key)}`,
      payload
    )
    return data.data
  },

  remove: async (key: string): Promise<void> => {
    await httpClient.delete(`/auth/roles/${encodeURIComponent(key)}`)
  },
}
