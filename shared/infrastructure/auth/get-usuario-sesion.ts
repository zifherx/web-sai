import { auth } from "@/shared/infrastructure/auth/better-auth.config"
import { toSedeIds } from "@/shared/infrastructure/auth/resolve-sesion"
import { resolveRoleAccess } from "@/shared/infrastructure/auth/role-access"
import type { AuthUsuario } from "@/types/auth.types"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"
import "server-only"

export const requireUsuarioSesion = cache(async (): Promise<AuthUsuario> => {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) redirect("/login")

  const rol = String(session.user.rol ?? "")
  const access = await resolveRoleAccess(rol)

  return {
    id: session.user.id,
    email: session.user.email,
    nombre: session.user.name,
    rol,
    rolNombre: access?.name ?? "Sin rol",
    permissions: access?.permissions ?? {},
    sedeScoped: access?.sedeScoped ?? false,
    sedeIds: toSedeIds(session.user.sedeIds),
  }
})
