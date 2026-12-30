import {
  CotizacionFiltersSchema,
  CotizacionIdSchema,
  CreateCotizacionSchema,
} from "@/modules/cotizacion/application/dto/cotizacion.dto"
import { cotizacionFactory } from "@/modules/cotizacion/infrastructure/cotizacion.factory"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { type RouteContext } from "@/shared/presentation/http/route-context"
import { type NextRequest } from "next/server"

type IdContext = RouteContext<{ id: string }>

/**
 * GET /api/cotizacion
 *
 * Filtros opcionales: from, to, sedeId, intencionCompra.
 */
export function getAllCotizacionesHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: { cotizacion: ["read"] }, tier: "authenticated" },
    async ({ scope }) => {
      const filtersDTO = CotizacionFiltersSchema.parse(
        Object.fromEntries(req.nextUrl.searchParams)
      )
      const data = await cotizacionFactory().getAll.execute(filtersDTO, scope)
      return ResponseFactory.success(data, "Cotizaciones obtenidas")
    }
  )
}

/**
 * GET /api/cotizacion/[id]
 *
 * Detalle con cliente, vehículo y sede populados.
 */
export function getCotizacionByIdHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(
    req,
    { access: { cotizacion: ["read"] }, tier: "authenticated" },
    async ({ scope }) => {
      const { id } = CotizacionIdSchema.parse(await ctx.params)
      const data = await cotizacionFactory().getById.execute(id, scope)
      return ResponseFactory.success(data, "Cotización obtenida")
    }
  )
}

/**
 * POST /api/cotizacion
 *
 * Crea una cotización desde el wizard. El use-case hace upsert del cliente
 * y persiste los IDs directos (vehiculoId, sedeId) enviados por el frontend.
 */
export function createCotizacionHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: "public", tier: "public-write" },
    async () => {
      const body = CreateCotizacionSchema.parse(await req.json())
      const data = await cotizacionFactory().create.execute(body)
      return ResponseFactory.created(data, "Cotización registrada exitosamente")
    }
  )
}
