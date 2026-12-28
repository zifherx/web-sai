import {
  publishLegalPageHandler,
  type SlugContext,
} from "@/modules/legal/presentation/legal.controller"
import { type NextRequest } from "next/server"

export const POST = (req: NextRequest, ctx: SlugContext) =>
  publishLegalPageHandler(req, ctx)
