import { getAllBitacorasHandler } from "@/modules/bitacora/presentation/bitacora.controller"
import { type NextRequest } from "next/server"

export const GET = (req: NextRequest) => getAllBitacorasHandler(req)
