import {
  CreateVehiculoSchema,
  UpdateVehiculoSchema,
  VehiculoFiltersSchema,
  VehiculoIdSchema,
  VehiculoMarcaSchema,
  VehiculoSlugSchema,
} from "@/modules/vehiculo/application/dto/vehiculo.dto"
import { vehiculoFactory } from "@/modules/vehiculo/infrastructure/vehiculo.factory"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { type RouteContext } from "@/shared/presentation/http/route-context"
import { withPublicCache } from "@/shared/presentation/http/with-public-cache"
import { type NextRequest } from "next/server"

type IdContext = RouteContext<{ id: string }>
type SlugContext = RouteContext<{ slug: string }>
type MarcaContext = RouteContext<{ marcaId: string }>

/**
 * GET /api/vehiculo — listado completo (incluye inactivos). Solo CMS.
 *
 * Filtros: marcaId, carroceriaId, isActive, isNuevo, isGLP, isLiquidacion,
 * isEntrega48H, precioMin, precioMax, slug. Orden: precio ascendente.
 */
export function getAllVehiculosHandler(req: NextRequest) {
  return apiHandler(req, { access: { vehiculo: ["read"] } }, async () => {
    const filtersDTO = VehiculoFiltersSchema.parse(
      Object.fromEntries(req.nextUrl.searchParams)
    )
    const data = await vehiculoFactory().getAll.execute(filtersDTO)
    return ResponseFactory.success(data, "Vehículos obtenidos")
  })
}

/**
 * GET /api/vehiculo/active — catálogo público. Mismos filtros sin `isActive`.
 */
export function getActiveVehiculosHandler(req: NextRequest) {
  return apiHandler(req, { access: "public" }, async () => {
    const { isActive: _, ...rest } = VehiculoFiltersSchema.parse(
      Object.fromEntries(req.nextUrl.searchParams)
    )
    const data = await vehiculoFactory().getActive.execute(rest)
    return withPublicCache(
      ResponseFactory.success(data, "Vehículos activos obtenidos")
    )
  })
}

/**
 * GET /api/vehiculo/slug/[slug] — detalle público.
 */
export function getVehiculoBySlugHandler(req: NextRequest, ctx: SlugContext) {
  return apiHandler(req, { access: "public" }, async () => {
    const { slug } = VehiculoSlugSchema.parse(await ctx.params)
    const data = await vehiculoFactory().getBySlug.execute(slug)
    return withPublicCache(ResponseFactory.success(data, "Vehículo obtenido"))
  })
}

/**
 * GET /api/vehiculo/marca/[marcaId] — vehículos activos de una marca. Público.
 */
export function getVehiculosByMarcaHandler(
  req: NextRequest,
  ctx: MarcaContext
) {
  return apiHandler(req, { access: "public" }, async () => {
    const { marcaId } = VehiculoMarcaSchema.parse(await ctx.params)
    const data = await vehiculoFactory().getByMarca.execute(marcaId)
    return withPublicCache(
      ResponseFactory.success(data, "Vehículos por marca obtenidos")
    )
  })
}

/**
 * GET /api/vehiculo/[id] — formulario de edición del CMS.
 */
export function getVehiculoByIdHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(req, { access: { vehiculo: ["read"] } }, async () => {
    const { id } = VehiculoIdSchema.parse(await ctx.params)
    const data = await vehiculoFactory().getById.execute(id)
    return ResponseFactory.success(data, "Vehículo obtenido")
  })
}

/**
 * POST /api/vehiculo — permiso `vehiculo:create`.
 */
export function createVehiculoHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: { vehiculo: ["create"] } },
    async ({ sesion }) => {
      const body = CreateVehiculoSchema.parse(await req.json())
      const data = await vehiculoFactory().create.execute(
        body,
        sesion.usuarioId
      )
      return ResponseFactory.created(data, "Vehículo creado")
    }
  )
}

/**
 * PATCH /api/vehiculo/[id] — actualización parcial, `vehiculo:update`.
 * Valida unicidad de slug excluyendo el propio registro.
 */
export function updateVehiculoHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(req, { access: { vehiculo: ["update"] } }, async () => {
    const { id } = VehiculoIdSchema.parse(await ctx.params)
    const body = UpdateVehiculoSchema.parse(await req.json())
    const data = await vehiculoFactory().update.execute(id, body)
    return ResponseFactory.success(data, "Vehículo actualizado")
  })
}

/**
 * DELETE /api/vehiculo/[id] — eliminación física, `vehiculo:delete`.
 */
export function deleteVehiculoHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(req, { access: { vehiculo: ["delete"] } }, async () => {
    const { id } = VehiculoIdSchema.parse(await ctx.params)
    const data = await vehiculoFactory().delete.execute(id)
    return ResponseFactory.success(data, "Vehículo eliminado")
  })
}
