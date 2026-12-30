import { UsuariosView } from "@/app/(routes)/(cms)/cms/usuarios/_components/UsuariosView"
import { can } from "@/shared/domain/authorization/permission-statement"
import { requireUsuarioSesion } from "@/shared/infrastructure/auth/get-usuario-sesion"
import { type Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Usuarios y permisos",
}

export default async function UsuariosPage() {
  const { id, permissions } = await requireUsuarioSesion()
  if (!can(permissions, { usuario: ["read"] })) redirect("/cms/dashboard")

  return (
    <UsuariosView
      usuarioActualId={id}
      permissions={{
        crearUsuario: can(permissions, { usuario: ["create"] }),
        editarUsuario: can(permissions, {
          usuario: ["update"],
          rol: ["read"],
        }),
        verRoles: can(permissions, { rol: ["read"] }),
        roles: {
          create: can(permissions, { rol: ["create"] }),
          update: can(permissions, { rol: ["update"] }),
          delete: can(permissions, { rol: ["delete"] }),
        },
      }}
    />
  )
}
