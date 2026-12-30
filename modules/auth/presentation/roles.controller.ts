import {
  CreateRolSchema,
  RolKeyParamSchema,
  UpdateRolSchema,
} from "@/modules/auth/application/dto/rol.dto"
import { SeedNoAutorizadoError } from "@/modules/auth/domain/auth.errors"
import { authFactory } from "@/modules/auth/infrastructure/auth.factory"
import { isValidSeedSecret } from "@/shared/infrastructure/auth/seed-secret"
import { connectDB } from "@/shared/infrastructure/connection"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { type RouteContext } from "@/shared/presentation/http/route-context"
import { type NextRequest } from "next/server"

type KeyContext = RouteContext<{ key: string }>

/** GET /api/auth/roles — permiso `rol:read`. Incluye cuántos usuarios tiene cada rol. */
export function listRolesHandler(req: NextRequest) {
  return apiHandler(req, { access: { rol: ["read"] } }, async () => {
    const data = await authFactory().listRoles.execute()
    return ResponseFactory.success(data, "Roles obtenidos")
  })
}

/** POST /api/auth/roles — permiso `rol:create`. */
export function createRolHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: { rol: ["create"] } },
    async ({ sesion }) => {
      const body = CreateRolSchema.parse(await req.json())
      const data = await authFactory().createRol.execute(body, sesion.usuarioId)
      return ResponseFactory.created(data, "Rol creado")
    }
  )
}

/** PATCH /api/auth/roles/[key] — permiso `rol:update`. Control de concurrencia con `lockVersion` (409). */
export function updateRolHandler(req: NextRequest, ctx: KeyContext) {
  return apiHandler(
    req,
    { access: { rol: ["update"] } },
    async ({ sesion }) => {
      const { key } = RolKeyParamSchema.parse(await ctx.params)
      const body = UpdateRolSchema.parse(await req.json())
      const data = await authFactory().updateRol.execute(
        key,
        body,
        sesion.usuarioId
      )
      return ResponseFactory.success(data, "Rol actualizado")
    }
  )
}

/** DELETE /api/auth/roles/[key] — permiso `rol:delete`. Solo roles propios sin usuarios. */
export function deleteRolHandler(req: NextRequest, ctx: KeyContext) {
  return apiHandler(req, { access: { rol: ["delete"] } }, async () => {
    const { key } = RolKeyParamSchema.parse(await ctx.params)
    await authFactory().deleteRol.execute(key)
    return ResponseFactory.success(null, "Rol eliminado")
  })
}

/**
 * POST /api/auth/roles/seed — header `x-seed-secret`.
 * Crea los roles de sistema que falten y migra `user.sedeId` → `sedeIds`. Idempotente.
 */
export function seedRolesHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: "public", tier: "public-write", db: false },
    async () => {
      if (!isValidSeedSecret(req.headers.get("x-seed-secret"))) {
        throw new SeedNoAutorizadoError()
      }
      await connectDB()
      const data = await authFactory().seedRoles.execute()
      return ResponseFactory.success(data, "Roles sincronizados")
    }
  )
}
