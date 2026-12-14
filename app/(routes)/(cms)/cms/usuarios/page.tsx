import { UsuariosView } from "@/app/(routes)/(cms)/cms/usuarios/components/UsuariosView"
import { requireUsuarioSesion } from "@/shared/infrastructure/auth/get-usuario-sesion"
import { hasPermission } from "@/shared/infrastructure/auth/permissions"
import { type Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Usuarios y permisos",
}

export default async function UsuariosPage() {
  const usuario = await requireUsuarioSesion()
  if (!hasPermission(usuario.rol, { usuario: ["read"] })) {
    redirect("/cms/dashboard")
  }

  return (
    <UsuariosView
      puedeCrear={hasPermission(usuario.rol, { usuario: ["create"] })}
    />
  )
}
