import {
  deleteCarroceriaHandler,
  getCarroceriaByIdHandler,
  updateCarroceriaHandler,
} from "@/modules/carroceria/presentation/carroceria.controller"
import { type NextRequest } from "next/server"

type RouteContext = { params: Promise<{ id: string }> }

export const GET = (req: NextRequest, ctx: RouteContext) =>
  getCarroceriaByIdHandler(req, ctx)
export const PATCH = (req: NextRequest, ctx: RouteContext) =>
  updateCarroceriaHandler(req, ctx)
export const DELETE = (req: NextRequest, ctx: RouteContext) =>
  deleteCarroceriaHandler(req, ctx)
