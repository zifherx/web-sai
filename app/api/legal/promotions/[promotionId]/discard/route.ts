import {
  discardLegalPromotionDraftHandler,
  type PromotionContext,
} from "@/modules/legal/presentation/legal.controller"
import { type NextRequest } from "next/server"

export const POST = (req: NextRequest, ctx: PromotionContext) =>
  discardLegalPromotionDraftHandler(req, ctx)
