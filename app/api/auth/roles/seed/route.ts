import { seedRolesHandler } from "@/modules/auth/presentation/roles.controller"
import { type NextRequest } from "next/server"

export const POST = (req: NextRequest) => seedRolesHandler(req)
