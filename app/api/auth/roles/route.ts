import {
  createRolHandler,
  listRolesHandler,
} from "@/modules/auth/presentation/roles.controller"
import { type NextRequest } from "next/server"

export const GET = (req: NextRequest) => listRolesHandler(req)
export const POST = (req: NextRequest) => createRolHandler(req)
