import {
  getLegalPageRevisionHandler,
  type SlugRevisionContext,
} from "@/modules/legal/presentation/legal.controller"
import { type NextRequest } from "next/server"

export const GET = (req: NextRequest, ctx: SlugRevisionContext) =>
  getLegalPageRevisionHandler(req, ctx)
