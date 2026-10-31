import {
  CreateSystemEmailSchema,
  SystemEmailAreaSchema,
  SystemEmailIdSchema,
} from "@/modules/system-email/application/dto/system-email.dto"
import { systemEmailFactory } from "@/modules/system-email/infrastructure/system-email.factory"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { type RouteContext } from "@/shared/presentation/http/route-context"
import { type NextRequest } from "next/server"

type IdContext = RouteContext<{ id: string }>
type AreaContext = RouteContext<{ area: string }>

/**
 * GET /api/system-email — todos los emails (activos e inactivos).
 */
export function getAllSystemEmailsHandler(req: NextRequest) {
  return apiHandler(req, { access: { systemEmail: ["read"] } }, async () => {
    const data = await systemEmailFactory().getAll.execute()
    return ResponseFactory.success(data, "Emails de sistema obtenidos")
  })
}

/**
 * GET /api/system-email/[id]
 */
export function getSystemEmailByIdHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(req, { access: { systemEmail: ["read"] } }, async () => {
    const { id } = SystemEmailIdSchema.parse(await ctx.params)
    const data = await systemEmailFactory().getById.execute(id)
    return ResponseFactory.success(data, "Email de sistema obtenido")
  })
}

/**
 * GET /api/system-email/area/[area]
 *
 * Email activo de un área. Retorna DTO reducido (area + email).
 */
export function getSystemEmailByAreaHandler(
  req: NextRequest,
  ctx: AreaContext
) {
  return apiHandler(req, { access: { systemEmail: ["read"] } }, async () => {
    const { area } = SystemEmailAreaSchema.parse(await ctx.params)
    const data = await systemEmailFactory().getByArea.execute(area)
    return ResponseFactory.success(data, "Email de área obtenido")
  })
}

/**
 * POST /api/system-email — registra un email para un área.
 */
export function createSystemEmailHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: { systemEmail: ["create"] } },
    async ({ sesion }) => {
      const body = CreateSystemEmailSchema.parse(await req.json())
      const data = await systemEmailFactory().create.execute(
        body,
        sesion.usuarioId
      )
      return ResponseFactory.created(data, "Email de sistema creado")
    }
  )
}
