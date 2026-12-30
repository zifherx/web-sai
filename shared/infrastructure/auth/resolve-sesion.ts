import { auth } from "@/shared/infrastructure/auth/better-auth.config"
import { getSessionCookie } from "better-auth/cookies"
import { type NextRequest } from "next/server"

export interface SesionUsuario {
  usuarioId: string
  nombre: string
  rol: string
  sedeIds: string[]
}

const sesionPorRequest = new WeakMap<Request, Promise<SesionUsuario | null>>()

export function resolveSesion(req: NextRequest): Promise<SesionUsuario | null> {
  let pending = sesionPorRequest.get(req)
  if (!pending) {
    pending = cargarSesion(req)
    sesionPorRequest.set(req, pending)
  }
  return pending
}

async function cargarSesion(req: NextRequest): Promise<SesionUsuario | null> {
  if (!getSessionCookie(req)) return null

  const session = await auth.api.getSession({ headers: req.headers })
  if (!session) return null

  return {
    usuarioId: session.user.id,
    nombre: session.user.name,
    rol: String(session.user.rol ?? ""),
    sedeIds: toSedeIds(session.user.sedeIds),
  }
}

export function toSedeIds(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((v): v is string => typeof v === "string" && v !== "")
}
