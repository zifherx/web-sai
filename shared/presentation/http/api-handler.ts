import { ForbiddenError, UnauthorizedError } from "@/shared/domain/auth-error"
import {
  can,
  type PermissionRequest,
} from "@/shared/domain/authorization/permission-statement"
import { type SedeScope } from "@/shared/domain/authorization/sede-scope"
import {
  resolveSesion,
  type SesionUsuario,
} from "@/shared/infrastructure/auth/resolve-sesion"
import { resolveRoleAccess } from "@/shared/infrastructure/auth/role-access"
import { connectDB } from "@/shared/infrastructure/connection"
import { type RateLimitTier } from "@/shared/infrastructure/rate-limit/rate-limiter"
import {
  applyRateLimit,
  resolveDefaultTier,
} from "@/shared/presentation/http/rate-limit.guard"
import { withHandler } from "@/shared/presentation/http/with-handler"
import { withRateLimitHeaders } from "@/shared/presentation/http/with-rate-limit.headers"
import { type NextRequest } from "next/server"

export type ApiAccess = "public" | "authenticated" | PermissionRequest

export interface ApiHandlerOptions<A extends ApiAccess> {
  access: A
  tier?: RateLimitTier
  db?: boolean
}

type SesionFor<A extends ApiAccess> = A extends "public"
  ? SesionUsuario | null
  : SesionUsuario

export interface ApiContext<A extends ApiAccess> {
  sesion: SesionFor<A>
  scope: SedeScope | null
}

export function apiHandler<A extends ApiAccess>(
  req: NextRequest,
  options: ApiHandlerOptions<A>,
  action: (ctx: ApiContext<A>) => Promise<Response>
): Promise<Response> {
  return withHandler(async () => {
    const sesion = await resolveSesion(req)

    const tier = options.tier ?? resolveDefaultTier(req.method, sesion !== null)
    const rl = await applyRateLimit(req, tier, sesion?.usuarioId ?? null)
    if (!rl.allowed) return rl.response

    const scope = await authorize(options.access, sesion)

    if (options.db !== false) await connectDB()
    const response = await action({
      sesion: sesion as SesionFor<A>,
      scope,
    })
    return withRateLimitHeaders(response, rl.headers)
  })
}

async function authorize(
  access: ApiAccess,
  sesion: SesionUsuario | null
): Promise<SedeScope | null> {
  if (access === "public") return null
  if (!sesion) throw new UnauthorizedError()

  const role = await resolveRoleAccess(sesion.rol)
  if (access !== "authenticated" && !can(role?.permissions, access)) {
    throw new ForbiddenError()
  }
  return role?.sedeScoped ? { sedeIds: sesion.sedeIds } : null
}
