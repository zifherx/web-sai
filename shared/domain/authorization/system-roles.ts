import {
  fullPermissions,
  type PermissionSet,
} from "@/shared/domain/authorization/permission-statement"

export const ADMIN_ROL_KEY = "admin"
export const ROL_KEY_DEFAULT = "sede"

export interface SystemRoleDefinition {
  key: string
  name: string
  description: string
  sedeScoped: boolean
  permissions: PermissionSet
}

const CRUD = ["read", "create", "update", "delete"] as const

export const SYSTEM_ROLES: readonly SystemRoleDefinition[] = [
  {
    key: ADMIN_ROL_KEY,
    name: "Administrador",
    description:
      "Acceso total: usuarios, roles, configuración del sitio, contenido, leads y legal.",
    sedeScoped: false,
    permissions: fullPermissions(),
  },
  {
    key: "editor",
    name: "Editor de contenido",
    description:
      "Gestiona portadas, vehículos, carrocerías, marcas y media. Solo lectura en legal.",
    sedeScoped: false,
    permissions: {
      portada: [...CRUD],
      marca: ["read", "create", "update"],
      carroceria: [...CRUD],
      vehiculo: [...CRUD],
      sede: ["read", "update"],
      media: [...CRUD],
      legalPage: ["read"],
      legalPromotion: ["read"],
      vehicleLegalNote: ["read"],
    },
  },
  {
    key: "editorLegal",
    name: "Editor legal",
    description:
      "Edita y publica páginas legales, promociones y notas legales de vehículos.",
    sedeScoped: false,
    permissions: {
      marca: ["read"],
      vehiculo: ["read"],
      media: ["read", "create"],
      legalPage: ["read", "update", "publish", "restore"],
      legalPromotion: ["read", "create", "update", "publish", "restore"],
      vehicleLegalNote: ["read", "update", "publish", "restore"],
    },
  },
  {
    key: ROL_KEY_DEFAULT,
    name: "Personal de sede",
    description:
      "Consulta las citas, cotizaciones y reclamos de sus sedes asignadas.",
    sedeScoped: true,
    permissions: {
      marca: ["read"],
      vehiculo: ["read"],
      sede: ["read"],
      cita: ["read"],
      cotizacion: ["read"],
      reclamo: ["read"],
    },
  },
]

export function findSystemRole(key: string): SystemRoleDefinition | undefined {
  return SYSTEM_ROLES.find((rol) => rol.key === key)
}

export function isSystemRoleKey(key: string): boolean {
  return findSystemRole(key) !== undefined
}
