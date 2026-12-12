import {
  CarroceriaIdSchema,
  CreateCarroceriaSchema,
  UpdateCarroceriaSchema,
} from "@/modules/carroceria/application/dto/carroceria.dto"
import { carroceriaFactory } from "@/modules/carroceria/infrastructure/carroceria.factory"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { type RouteContext } from "@/shared/presentation/http/route-context"
import { withPublicCache } from "@/shared/presentation/http/with-public-cache"
import { type NextRequest } from "next/server"

type IdContext = RouteContext<{ id: string }>

/**
 * GET /api/carroceria — listado completo (incluye inactivas). Solo CMS.
 */
export function getAllCarroceriasHandler(req: NextRequest) {
  return apiHandler(req, { access: { carroceria: ["read"] } }, async () => {
    const filter = Object.fromEntries(req.nextUrl.searchParams)
    const data = await carroceriaFactory().getAll.execute(filter)
    return ResponseFactory.success(data, "Carrocerías obtenidas")
  })
}

/**
 * GET /api/carroceria/active — solo activas. Público, cache de CDN.
 */
export function getActiveCarroceriasHandler(req: NextRequest) {
  return apiHandler(req, { access: "public" }, async () => {
    const data = await carroceriaFactory().getActive.execute()
    return withPublicCache(
      ResponseFactory.success(data, "Carrocerías activas obtenidas")
    )
  })
}

/**
 * GET /api/carroceria/[id] — formulario de edición del CMS.
 */
export function getCarroceriaByIdHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(req, { access: { carroceria: ["read"] } }, async () => {
    const { id } = CarroceriaIdSchema.parse(await ctx.params)
    const data = await carroceriaFactory().getById.execute(id)
    return ResponseFactory.success(data, "Carrocería obtenida")
  })
}

/**
 * POST /api/carroceria — permiso `carroceria:create`.
 */
export function createCarroceriaHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: { carroceria: ["create"] } },
    async ({ sesion }) => {
      const body = CreateCarroceriaSchema.parse(await req.json())
      const data = await carroceriaFactory().create.execute(
        body,
        sesion.usuarioId
      )
      return ResponseFactory.created(data, "Carrocería creada")
    }
  )
}

/**
 * PATCH /api/carroceria/[id] — actualización parcial, `carroceria:update`.
 */
export function updateCarroceriaHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(req, { access: { carroceria: ["update"] } }, async () => {
    const { id } = CarroceriaIdSchema.parse(await ctx.params)
    const body = UpdateCarroceriaSchema.parse(await req.json())
    const data = await carroceriaFactory().update.execute(id, body)
    return ResponseFactory.success(data, "Carrocería actualizada")
  })
}

/**
 * DELETE /api/carroceria/[id] — eliminación física, `carroceria:delete`.
 */
export function deleteCarroceriaHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(req, { access: { carroceria: ["delete"] } }, async () => {
    const { id } = CarroceriaIdSchema.parse(await ctx.params)
    const data = await carroceriaFactory().delete.execute(id)
    return ResponseFactory.success(data, "Carrocería eliminada")
  })
}
