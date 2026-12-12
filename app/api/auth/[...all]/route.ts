import { auth } from "@/shared/infrastructure/auth/better-auth.config"
import { toNextJsHandler } from "better-auth/next-js"

export const { GET, POST } = toNextJsHandler(auth)
