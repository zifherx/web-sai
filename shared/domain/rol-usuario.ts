export const ROLES_USUARIO = ["admin", "editor", "editorLegal", "sede"] as const

export type RolUsuario = (typeof ROLES_USUARIO)[number]

export const ROL_USUARIO_DEFAULT: RolUsuario = "sede"

export const ROL_USUARIO_LABEL: Record<RolUsuario, string> = {
  admin: "Administrador",
  editor: "Editor de contenido",
  editorLegal: "Editor legal",
  sede: "Personal de sede",
}

export function isRolUsuario(value: unknown): value is RolUsuario {
  return (
    typeof value === "string" &&
    (ROLES_USUARIO as readonly string[]).includes(value)
  )
}
