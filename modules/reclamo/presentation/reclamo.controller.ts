import {
  CreateReclamoSchema,
  ReclamoFiltersSchema,
  ReclamoIdSchema,
} from "@/modules/reclamo/application/dtos/reclamo.dto"
import { reclamoFactory } from "@/modules/reclamo/infrastructure/reclamo.factory"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { type RouteContext } from "@/shared/presentation/http/route-context"
import { type NextRequest } from "next/server"

type IdContext = RouteContext<{ id: string }>

/**
 * GET /api/reclamo
 *
 * Filtros opcionales: tipoSolicitud, sedeCodexHR, fecha.
 */
export function getAllReclamosHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: { reclamo: ["read"] }, tier: "authenticated" },
    async () => {
      const filtersDTO = ReclamoFiltersSchema.parse(
        Object.fromEntries(req.nextUrl.searchParams)
      )
      const data = await reclamoFactory().getAll.execute(filtersDTO)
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
    async () => {
      const { id } = ReclamoIdSchema.parse(await ctx.params)
      const data = await reclamoFactory().getById.execute(id)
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
