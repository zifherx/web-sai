import {
  getLegalPromotionRevisionHandler,
  type PromotionRevisionContext,
} from "@/modules/legal/presentation/legal.controller"
import { type NextRequest } from "next/server"

export const GET = (req: NextRequest, ctx: PromotionRevisionContext) =>
  getLegalPromotionRevisionHandler(req, ctx)
