import {
  listLegalPageRevisionsHandler,
  type SlugContext,
} from "@/modules/legal/presentation/legal.controller"
import { type NextRequest } from "next/server"

export const GET = (req: NextRequest, ctx: SlugContext) =>
  listLegalPageRevisionsHandler(req, ctx)
