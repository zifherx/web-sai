import { getAuth } from "@/shared/infrastructure/auth/better-auth.config"
import { toNextJsHandler } from "better-auth/next-js"

// Perezoso: la instancia (y su conexión a Mongo) se crea con el primer request.
export const GET = (req: Request) => toNextJsHandler(getAuth()).GET(req)
export const POST = (req: Request) => toNextJsHandler(getAuth()).POST(req)
