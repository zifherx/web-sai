import {
  CreateMarcaSchema,
  MarcaIdSchema,
  MarcaSlugSchema,
  UpdateMarcaSchema,
} from "@/modules/marca/application/dtos/marca.dto"
import { marcaFactory } from "@/modules/marca/infrastructure/marca.factory"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { type RouteContext } from "@/shared/presentation/http/route-context"
import { withPublicCache } from "@/shared/presentation/http/with-public-cache"
import { type NextRequest } from "next/server"

type IdContext = RouteContext<{ id: string }>
type SlugContext = RouteContext<{ slug: string }>

/**
 * GET /api/marca
 *
 * Query params como filtros opcionales (`?isActive=true`).
 * Lo consume el CMS → sin cache de CDN.
 */
export function getAllMarcasHandler(req: NextRequest) {
  return apiHandler(req, { access: { marca: ["read"] } }, async () => {
    const filter = Object.fromEntries(req.nextUrl.searchParams)
    const data = await marcaFactory().getAll.execute(filter)
    return ResponseFactory.success(data, "Marcas obtenidas")
  })
}

/**
 * GET /api/marca/active
 *
 * Solo marcas activas, ordenadas por nombre — frontend público.
 */
export function getActiveMarcasHandler(req: NextRequest) {
  return apiHandler(req, { access: "public" }, async () => {
    const data = await marcaFactory().getActive.execute()
    return withPublicCache(
      ResponseFactory.success(data, "Marcas activas obtenidas")
    )
  })
}

/**
 * GET /api/marca/[id]
 *
 * Lookup por ObjectId — formulario de edición del CMS.
 */
export function getMarcaByIdHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(req, { access: { marca: ["read"] } }, async () => {
    const { id } = MarcaIdSchema.parse(await ctx.params)
    const data = await marcaFactory().getById.execute(id)
    return ResponseFactory.success(data, "Marca obtenida")
  })
}

/**
 * GET /api/marca/slug/[slug]
 *
 * Lookup por slug público — páginas de detalle de marca.
 */
export function getMarcaBySlugHandler(req: NextRequest, ctx: SlugContext) {
  return apiHandler(req, { access: "public" }, async () => {
    const { slug } = MarcaSlugSchema.parse(await ctx.params)
    const data = await marcaFactory().getBySlug.execute(slug)
    return withPublicCache(ResponseFactory.success(data, "Marca obtenida"))
  })
}

/**
 * POST /api/marca — solo CMS autenticado.
 */
export function createMarcaHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: { marca: ["create"] } },
    async ({ sesion }) => {
      const body = CreateMarcaSchema.parse(await req.json())
      const data = await marcaFactory().create.execute(body, sesion.usuarioId)
      return ResponseFactory.created(data, "Marca creada")
    }
  )
}

/**
 * PATCH /api/marca/[id] — actualización parcial, solo CMS autenticado.
 */
export function updateMarcaHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(req, { access: { marca: ["update"] } }, async () => {
    const { id } = MarcaIdSchema.parse(await ctx.params)
    const body = UpdateMarcaSchema.parse(await req.json())
    const data = await marcaFactory().update.execute(id, body)
    return ResponseFactory.success(data, "Marca actualizada")
  })
}

/**
 * DELETE /api/marca/[id] — eliminación física, solo CMS autenticado.
 */
export function deleteMarcaHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(req, { access: { marca: ["delete"] } }, async () => {
    const { id } = MarcaIdSchema.parse(await ctx.params)
    const data = await marcaFactory().delete.execute(id)
    return ResponseFactory.success(data, "Marca eliminada")
  })
}
