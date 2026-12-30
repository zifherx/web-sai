import {
  deleteRolHandler,
  updateRolHandler,
} from "@/modules/auth/presentation/roles.controller"
import { type NextRequest } from "next/server"

type RouteContext = { params: Promise<{ key: string }> }

export const PATCH = (req: NextRequest, ctx: RouteContext) =>
  updateRolHandler(req, ctx)
export const DELETE = (req: NextRequest, ctx: RouteContext) =>
  deleteRolHandler(req, ctx)
