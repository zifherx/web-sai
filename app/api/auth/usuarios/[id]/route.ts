import { updateUsuarioHandler } from "@/modules/auth/presentation/usuarios.controller"
import { type NextRequest } from "next/server"

type RouteContext = { params: Promise<{ id: string }> }

export const PATCH = (req: NextRequest, ctx: RouteContext) =>
  updateUsuarioHandler(req, ctx)
