import type {
  CreateRolDTO,
  RolResponseDTO,
  UpdateRolDTO,
} from "@/modules/auth/application/dto/rol.dto"
import type { IUsuario } from "@/modules/auth/application/dto/usuario.dto"
import type {
  PermissionRequest,
  PermissionSet,
} from "@/shared/domain/authorization/permission-statement"
import { type LucideIcon } from "lucide-react"

export interface LoginPayload {
  email: string
  password: string
}

/** Usuario de la sesión, con sus permisos efectivos (los resuelve el layout del CMS). */
export interface AuthUsuario {
  id: string
  email: string
  nombre: string
  rol: string
  rolNombre: string
  permissions: PermissionSet
  sedeScoped: boolean
  sedeIds: string[]
}

/** Usuario en el listado de administración. */
export type UsuarioItem = IUsuario

export type Rol = RolResponseDTO
export type CreateRolPayload = CreateRolDTO
export type UpdateRolPayload = UpdateRolDTO

export interface NavMenuItem {
  label: string
  slug: string
  icon: LucideIcon
  color: string
  hasSubmenu: boolean
  permission?: PermissionRequest
}

export interface CreateUsuarioPayload {
  email: string
  password: string
  nombre: string
  rol: string
  sedeIds: string[]
}

export interface UpdateUsuarioPayload {
  nombre?: string
  rol: string
  sedeIds: string[]
}
