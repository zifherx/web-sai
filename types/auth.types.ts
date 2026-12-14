import { type RolUsuario } from "@/shared/domain/rol-usuario"
import { type PermissionRequest } from "@/shared/infrastructure/auth/permissions"
import { type LucideIcon } from "lucide-react"

export type UsuarioRol = RolUsuario

export interface LoginPayload {
  email: string
  password: string
}

export interface AuthUsuario {
  id: string
  email: string
  nombre: string
  rol: UsuarioRol
  sedeId: string | null
}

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
  rol: UsuarioRol
  sedeId?: string
}
