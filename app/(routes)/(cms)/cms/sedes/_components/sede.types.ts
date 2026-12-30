import { type SedeType } from "@/types"

export type SedeViewMode = "table" | "cards"
export type SedeStatusFilter = "all" | "active" | "inactive"
export type SedeTipoFilter = "all" | "taller" | "ventas"

export interface SedePermissions {
  create: boolean
  update: boolean
  delete: boolean
}

export interface SedeItemActions {
  permissions: SedePermissions
  onEdit: (sede: SedeType) => void
  onToggleActive: (sede: SedeType) => void
  onDelete: (sede: SedeType) => void
}
