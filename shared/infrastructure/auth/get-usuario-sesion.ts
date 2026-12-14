import { isRolUsuario, ROL_USUARIO_DEFAULT } from "@/shared/domain/rol-usuario"
import { auth } from "@/shared/infrastructure/auth/better-auth.config"
import type { AuthUsuario } from "@/types/auth.types"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import "server-only"

export async function requireUsuarioSesion(): Promise<AuthUsuario> {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) redirect("/login")

  return {
    id: session.user.id,
    email: session.user.email,
    nombre: session.user.name,
    rol: isRolUsuario(session.user.rol)
      ? session.user.rol
      : ROL_USUARIO_DEFAULT,
    sedeId: session.user.sedeId ?? null,
  }
}
