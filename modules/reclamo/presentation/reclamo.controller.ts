import {
  CreateReclamoSchema,
  ReclamoFiltersSchema,
  ReclamoIdSchema,
} from "@/modules/reclamo/application/dto/reclamo.dto"
import { reclamoFactory } from "@/modules/reclamo/infrastructure/reclamo.factory"
import { UnauthorizedError } from "@/shared/domain/auth-error"
import { isValidSeedSecret } from "@/shared/infrastructure/auth/seed-secret"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { type RouteContext } from "@/shared/presentation/http/route-context"
import { type NextRequest } from "next/server"

type IdContext = RouteContext<{ id: string }>

/**
 * GET /api/reclamo
 *
 * Filtros opcionales: sedeId, tipoSolicitud, sedeCodexHR, fecha.
 * Un rol por sede solo ve los reclamos de sus sedes (A1).
 */
export function getAllReclamosHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: { reclamo: ["read"] }, tier: "authenticated" },
    async ({ scope }) => {
      const filtersDTO = ReclamoFiltersSchema.parse(
        Object.fromEntries(req.nextUrl.searchParams)
      )
      const data = await reclamoFactory().getAll.execute(filtersDTO, scope)
      return ResponseFactory.success(data, "Reclamos obtenidos")
    }
  )
}

/**
 * GET /api/reclamo/[id]
 */
export function getReclamoByIdHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(
    req,
    { access: { reclamo: ["read"] }, tier: "authenticated" },
    async ({ scope }) => {
      const { id } = ReclamoIdSchema.parse(await ctx.params)
      const data = await reclamoFactory().getById.execute(id, scope)
      return ResponseFactory.success(data, "Reclamo obtenido")
    }
  )
}

/**
 * POST /api/reclamo
 *
 * Crea un reclamo; el número correlativo se genera en el use-case.
 */
export function createReclamoHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: "public", tier: "public-write" },
    async () => {
      const body = CreateReclamoSchema.parse(await req.json())
      const data = await reclamoFactory().create.execute(body)
      return ResponseFactory.created(data, "Reclamo registrado exitosamente")
    }
  )
}

/**
 * POST /api/reclamo/backfill-sede — header `x-seed-secret`.
 * Migración A1: asigna `sedeId` a los reclamos existentes según su código HR.
 * Idempotente; devuelve los que no se pudieron resolver.
 */
export function backfillReclamoSedeHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: "public", tier: "public-write" },
    async () => {
      if (!isValidSeedSecret(req.headers.get("x-seed-secret"))) {
        throw new UnauthorizedError()
      }
      const data = await reclamoFactory().backfillSede.execute()
      return ResponseFactory.success(data, "Sedes de reclamos asignadas")
    }
  )
}
