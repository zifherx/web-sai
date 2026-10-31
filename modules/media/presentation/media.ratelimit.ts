import { type RateLimitTier } from "@/shared/infrastructure/rate-limit/rate-limit.middleware"
import { applyRateLimit } from "@/shared/presentation/http/rate-limit.guard"
import { type NextRequest } from "next/server"

function resolveMediaTier(req: NextRequest): RateLimitTier {
  const isGet = req.method.toUpperCase() === "GET"
  return isGet ? "cms-read" : "authenticated"
}

export async function mediaRateLimit(req: NextRequest) {
  const tier = resolveMediaTier(req)
  return applyRateLimit(req, tier)
}
