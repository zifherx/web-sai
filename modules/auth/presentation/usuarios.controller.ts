import {
  createUsuarioSchema,
  updateUsuarioSchema,
} from "@/modules/auth/application/dto/create-usuario.dto"
import { authFactory } from "@/modules/auth/infrastructure/auth.factory"
import { IdParamSchema } from "@/shared/application/validation/object-id.schema"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { type RouteContext } from "@/shared/presentation/http/route-context"
import { type NextRequest } from "next/server"

type IdContext = RouteContext<{ id: string }>

/**
 * GET /api/auth/usuarios — permiso `usuario:read`.
 */
export function listUsuariosHandler(req: NextRequest) {
  return apiHandler(req, { access: { usuario: ["read"] } }, async () => {
    const data = await authFactory().listUsuarios.execute()
    return ResponseFactory.success(data, "Usuarios obtenidos")
  })
}

/**
 * POST /api/auth/usuarios — permiso `usuario:create`.
 */
export function createUsuarioHandler(req: NextRequest) {
  return apiHandler(req, { access: { usuario: ["create"] } }, async () => {
    const body = createUsuarioSchema.parse(await req.json())
    const data = await authFactory().createUsuario.execute(body)
    return ResponseFactory.created(data, "Usuario creado")
  })
}

/**
 * PATCH /api/auth/usuarios/[id] — permiso `usuario:update`.
 * Cambia nombre, rol y sedes; si cambia el acceso, cierra sus sesiones.
 */
export function updateUsuarioHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(
    req,
    { access: { usuario: ["update"] } },
    async ({ sesion }) => {
      const { id } = IdParamSchema.parse(await ctx.params)
      const body = updateUsuarioSchema.parse(await req.json())
      const data = await authFactory().updateUsuario.execute(
        id,
        body,
        sesion.usuarioId
      )
      return ResponseFactory.success(data, "Usuario actualizado")
    }
  )
}
