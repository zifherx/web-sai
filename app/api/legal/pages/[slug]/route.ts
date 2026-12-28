import {
  getLegalPageHandler,
  type SlugContext,
} from "@/modules/legal/presentation/legal.controller"
import { type NextRequest } from "next/server"

export const GET = (req: NextRequest, ctx: SlugContext) =>
  getLegalPageHandler(req, ctx)
