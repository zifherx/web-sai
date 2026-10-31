import {
  isRolUsuario,
  ROLES_USUARIO,
  type RolUsuario,
} from "@/shared/domain/rol-usuario"
import {
  createAccessControl,
  type Role,
  type RoleAuthorizeRequest,
} from "better-auth/plugins/access"

export const statement = {
  // ── Sistema ─────────────────────────────────────────────────────────────
  usuario: ["read", "create"],
  siteSettings: ["read", "update"],
  systemEmail: ["read", "create"],
  bitacora: ["read"],

  // ── Catálogo (contenido público) ────────────────────────────────────────
  portada: ["read", "create", "update", "delete"],
  marca: ["read", "create", "update", "delete"],
  carroceria: ["read", "create", "update", "delete"],
  vehiculo: ["read", "create", "update", "delete"],
  sede: ["read", "create", "update", "delete"],
  media: ["read", "create", "update", "delete"],

  // ── Leads (datos personales — Ley 29733) ────────────────────────────────
  cita: ["read"],
  cotizacion: ["read"],
  reclamo: ["read"],
  leadCorporativo: ["read"],

  // ── Legal (contenido versionado) ────────────────────────────────────────
  legalPage: ["read", "update", "publish", "restore"],
  legalPromotion: ["read", "create", "update", "publish", "restore", "delete"],
  vehicleLegalNote: ["read", "update", "publish", "restore"],
} as const

export const ac = createAccessControl(statement)

const CRUD = ["read", "create", "update", "delete"] as const

export const ROLES = {
  admin: ac.newRole({
    usuario: ["read", "create"],
    siteSettings: ["read", "update"],
    systemEmail: ["read", "create"],
    bitacora: ["read"],
    portada: [...CRUD],
    marca: [...CRUD],
    carroceria: [...CRUD],
    vehiculo: [...CRUD],
    sede: [...CRUD],
    media: [...CRUD],
    cita: ["read"],
    cotizacion: ["read"],
    reclamo: ["read"],
    leadCorporativo: ["read"],
    legalPage: ["read", "update", "publish", "restore"],
    legalPromotion: [
      "read",
      "create",
      "update",
      "publish",
      "restore",
      "delete",
    ],
    vehicleLegalNote: ["read", "update", "publish", "restore"],
  }),

  editor: ac.newRole({
    portada: [...CRUD],
    marca: ["read", "create", "update"],
    carroceria: [...CRUD],
    vehiculo: [...CRUD],
    sede: ["read", "update"],
    media: [...CRUD],
    legalPage: ["read"],
    legalPromotion: ["read"],
    vehicleLegalNote: ["read"],
  }),

  editorLegal: ac.newRole({
    marca: ["read"],
    vehiculo: ["read"],
    media: ["read", "create"],
    legalPage: ["read", "update", "publish", "restore"],
    legalPromotion: ["read", "create", "update", "publish", "restore"],
    vehicleLegalNote: ["read", "update", "publish", "restore"],
  }),

  sede: ac.newRole({
    marca: ["read"],
    vehiculo: ["read"],
    sede: ["read"],
    cita: ["read"],
    cotizacion: ["read"],
    reclamo: ["read"],
  }),
} satisfies Record<RolUsuario, Role>

export type PermissionRequest = RoleAuthorizeRequest<typeof statement>

export { isRolUsuario, ROLES_USUARIO, type RolUsuario }

export function hasPermission(
  rol: unknown,
  request: PermissionRequest
): boolean {
  if (!isRolUsuario(rol)) return false
  return ROLES[rol].authorize(request).success
}
