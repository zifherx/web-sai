import { getActiveCarroceriasHandler } from "@/modules/carroceria/presentation/carroceria.controller"
import { type NextRequest } from "next/server"

export const GET = (req: NextRequest) => getActiveCarroceriasHandler(req)
