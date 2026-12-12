import {
  CreateSedeSchema,
  SedeFiltersSchema,
  SedeIdSchema,
  SedeSlugSchema,
  UpdateSedeSchema,
} from "@/modules/sede/application/dtos/sede.dto"
import { sedeFactory } from "@/modules/sede/infrastructure/sede.factory"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { type RouteContext } from "@/shared/presentation/http/route-context"
import { withPublicCache } from "@/shared/presentation/http/with-public-cache"
import { type NextRequest } from "next/server"

type IdContext = RouteContext<{ id: string }>
type SlugContext = RouteContext<{ slug: string }>
type MarcaContext = RouteContext<{ marca: string }>

/**
 * GET /api/sedes
 *
 * Filtros via query params: ciudad, isActive, isTaller, marcaVentaId,
 * marcaTallerId. Lo consume el CMS → sin cache de CDN.
 */
export function getAllSedesHandler(req: NextRequest) {
  return apiHandler(req, { access: { sede: ["read"] } }, async () => {
    const filtersDTO = SedeFiltersSchema.parse(
      Object.fromEntries(req.nextUrl.searchParams)
    )
    const data = await sedeFactory().getAll.execute(filtersDTO)
    return ResponseFactory.success(data, "Sedes obtenidas")
  })
}

/**
 * GET /api/sedes/active
 *
 * Solo sedes activas. Acepta los mismos filtros que getAll excepto `isActive`.
 */
export function getActiveSedesHandler(req: NextRequest) {
  return apiHandler(req, { access: "public" }, async () => {
    const { isActive: _, ...rest } = SedeFiltersSchema.parse(
      Object.fromEntries(req.nextUrl.searchParams)
    )
    const data = await sedeFactory().getActive.execute(rest)
    return withPublicCache(
      ResponseFactory.success(data, "Sedes activas obtenidas")
    )
  })
}

/**
 * GET /api/sedes/talleres
 *
 * Sedes que operan como taller (isTaller=true, isActive=true).
 */
export function getTalleresHandler(req: NextRequest) {
  return apiHandler(req, { access: "public" }, async () => {
    const data = await sedeFactory().getTalleres.execute()
    return withPublicCache(ResponseFactory.success(data, "Talleres obtenidos"))
  })
}

/**
 * GET /api/sedes/slug/[slug]
 *
 * Lookup por slug público (páginas de detalle y mapa Leaflet).
 */
export function getSedeBySlugHandler(req: NextRequest, ctx: SlugContext) {
  return apiHandler(req, { access: "public" }, async () => {
    const { slug } = SedeSlugSchema.parse(await ctx.params)
    const data = await sedeFactory().getBySlug.execute(slug)
    return withPublicCache(ResponseFactory.success(data, "Sede obtenida"))
  })
}

/**
 * GET /api/sedes/marca/[marca]
 *
 * Sedes de venta de una marca dado su nombre. Si la marca no existe,
 * retorna lista vacía (el frontend maneja "sin sedes").
 */
export function getSedesByMarcaHandler(req: NextRequest, ctx: MarcaContext) {
  return apiHandler(req, { access: "public" }, async () => {
    const { marca } = await ctx.params
    const data = await sedeFactory().getByMarca.execute(marca)
    return withPublicCache(
      ResponseFactory.success(data, "Sedes por marca obtenidas")
    )
  })
}

/**
 * GET /api/sedes/[id]
 *
 * Lookup por ObjectId de MongoDB. Usado desde el CMS para
 * cargar el formulario de edición de una sede.
 */
export function getSedeByIdHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(req, { access: { sede: ["read"] } }, async () => {
    const { id } = SedeIdSchema.parse(await ctx.params)
    const data = await sedeFactory().getById.execute(id)
    return ResponseFactory.success(data, "Sede obtenida")
  })
}

/**
 * POST /api/sede — solo CMS autenticado.
 */
export function createSedeHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: { sede: ["create"] } },
    async ({ sesion }) => {
      const body = CreateSedeSchema.parse(await req.json())
      const data = await sedeFactory().create.execute(body, sesion.usuarioId)
      return ResponseFactory.created(data, "Sede creada")
    }
  )
}

/**
 * PATCH /api/sede/[id] — actualización parcial, solo CMS autenticado.
 * Valida unicidad de slug excluyendo el propio registro.
 */
export function updateSedeHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(req, { access: { sede: ["update"] } }, async () => {
    const { id } = SedeIdSchema.parse(await ctx.params)
    const body = UpdateSedeSchema.parse(await req.json())
    const data = await sedeFactory().update.execute(id, body)
    return ResponseFactory.success(data, "Sede actualizada")
  })
}

/**
 * DELETE /api/sede/[id] — eliminación física, solo CMS autenticado.
 */
export function deleteSedeHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(req, { access: { sede: ["delete"] } }, async () => {
    const { id } = SedeIdSchema.parse(await ctx.params)
    const data = await sedeFactory().delete.execute(id)
    return ResponseFactory.success(data, "Sede eliminada")
  })
}
