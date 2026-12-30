import { syncMediaLibraryHandler } from "@/modules/media/presentation/media.controller"
import { type NextRequest } from "next/server"

export const POST = (req: NextRequest) => syncMediaLibraryHandler(req)
