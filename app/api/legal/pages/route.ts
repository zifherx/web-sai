import { listLegalPagesHandler } from "@/modules/legal/presentation/legal.controller"
import { type NextRequest } from "next/server"

export const GET = (req: NextRequest) => listLegalPagesHandler(req)
