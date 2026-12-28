import {
  updateLegalPromotionSettingsHandler,
  type PromotionContext,
} from "@/modules/legal/presentation/legal.controller"
import { type NextRequest } from "next/server"

export const PATCH = (req: NextRequest, ctx: PromotionContext) =>
  updateLegalPromotionSettingsHandler(req, ctx)
