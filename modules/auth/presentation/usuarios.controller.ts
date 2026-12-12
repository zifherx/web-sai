import { createUsuarioSchema } from "@/modules/auth/application/dto/create-usuario.dto"
import { authFactory } from "@/modules/auth/infrastructure/auth.factory"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { type NextRequest } from "next/server"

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
