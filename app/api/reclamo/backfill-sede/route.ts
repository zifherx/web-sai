import { backfillReclamoSedeHandler } from "@/modules/reclamo/presentation/reclamo.controller"
import { type NextRequest } from "next/server"

export const POST = (req: NextRequest) => backfillReclamoSedeHandler(req)
