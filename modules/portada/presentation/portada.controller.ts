import {
  CreatePortadaSchema,
  PortadaIdSchema,
  UpdatePortadaSchema,
  VehiculoFiltersSchema,
} from "@/modules/portada/application/dto/portada.dto"
import { portadaFactory } from "@/modules/portada/infrastructure/portada.factory"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { type RouteContext } from "@/shared/presentation/http/route-context"
import { withPublicCache } from "@/shared/presentation/http/with-public-cache"
import { type NextRequest } from "next/server"

type IdContext = RouteContext<{ id: string }>

/**
 * GET /api/portada — listado completo (incluye inactivas). Solo CMS.
 */
export function getAllPortadasHandler(req: NextRequest) {
  return apiHandler(req, { access: { portada: ["read"] } }, async () => {
    const filterDTO = VehiculoFiltersSchema.parse(
      Object.fromEntries(req.nextUrl.searchParams)
    )
    const data = await portadaFactory().getAll.execute(filterDTO)
    return ResponseFactory.success(data, "Portadas obtenidas")
  })
}

/**
 * GET /api/portada/active — solo activas (Hero del home). Público + CDN.
 */
export function getActivePortadasHandler(req: NextRequest) {
  return apiHandler(req, { access: "public" }, async () => {
    const data = await portadaFactory().getActive.execute()
    return withPublicCache(
      ResponseFactory.success(data, "Portadas activas obtenidas")
    )
  })
}

/**
 * GET /api/portada/[id] — formulario de edición del CMS.
 */
export function getPortadaByIdHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(req, { access: { portada: ["read"] } }, async () => {
    const { id } = PortadaIdSchema.parse(await ctx.params)
    const data = await portadaFactory().getById.execute(id)
    return ResponseFactory.success(data, "Portada obtenida")
  })
}

/**
 * POST /api/portada — permiso `portada:create`.
 */
export function createPortadaHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: { portada: ["create"] } },
    async ({ sesion }) => {
      const body = CreatePortadaSchema.parse(await req.json())
      const data = await portadaFactory().create.execute(body, sesion.usuarioId)
      return ResponseFactory.created(data, "Portada creada")
    }
  )
}

/**
 * PATCH /api/portada/[id] — actualización parcial, `portada:update`.
 */
export function updatePortadaHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(req, { access: { portada: ["update"] } }, async () => {
    const { id } = PortadaIdSchema.parse(await ctx.params)
    const body = UpdatePortadaSchema.parse(await req.json())
    const data = await portadaFactory().update.execute(id, body)
    return ResponseFactory.success(data, "Portada actualizada")
  })
}

/**
 * DELETE /api/portada/[id] — eliminación física, `portada:delete`.
 */
export function deletePortadaHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(req, { access: { portada: ["delete"] } }, async () => {
    const { id } = PortadaIdSchema.parse(await ctx.params)
    const data = await portadaFactory().delete.execute(id)
    return ResponseFactory.success(data, "Portada eliminada")
  })
}
