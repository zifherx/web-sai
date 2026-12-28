import {
  restoreLegalPromotionRevisionHandler,
  type PromotionRevisionContext,
} from "@/modules/legal/presentation/legal.controller"
import { type NextRequest } from "next/server"

export const POST = (req: NextRequest, ctx: PromotionRevisionContext) =>
  restoreLegalPromotionRevisionHandler(req, ctx)
