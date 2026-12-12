import { resolveUserId } from "@/shared/infrastructure/auth/resolve-user-id"
import {
  getLimiter,
  TIER_CONFIG,
  type RateLimitTier,
} from "@/shared/infrastructure/rate-limit/rate-limiter"
import {
  buildHeaders,
  resolveIp,
  tooManyRequests,
  type RateLimitHeaders,
} from "@/shared/presentation/http/identity.helpers"
import { type NextRequest } from "next/server"

export type RateLimitResult =
  | { allowed: true; headers: RateLimitHeaders }
  | { allowed: false; response: Response; headers: RateLimitHeaders }

export function resolveDefaultTier(
  method: string,
  isAuthenticated: boolean
): RateLimitTier {
  if (method.toUpperCase() !== "GET") return "authenticated"
  return isAuthenticated ? "cms-read" : "public"
}

async function resolveKey(
  req: NextRequest,
  tier: RateLimitTier,
  userId: string | null | undefined
): Promise<string> {
  const ip = resolveIp(req)
  if (tier === "public") return `public:${ip}`

  const uid = userId === undefined ? await resolveUserId(req) : userId
  return uid ? `user:${uid}` : `ip:${ip}`
}

export async function applyRateLimit(
  req: NextRequest,
  tier: RateLimitTier,
  userId?: string | null
): Promise<RateLimitResult> {
  const key = await resolveKey(req, tier, userId)

  let result: { success: boolean; remaining: number; reset: number }

  try {
    result = await getLimiter(tier).limit(key)
  } catch (error) {
    console.warn(`[ratelimit] fail-open (${tier}):`, error)
    return {
      allowed: true,
      headers: buildHeaders(tier, TIER_CONFIG[tier].limit, Date.now()),
    }
  }

  const { success, remaining, reset } = result
  const headers = buildHeaders(tier, remaining, reset)

  if (!success) {
    return {
      allowed: false,
      response: tooManyRequests(tier, remaining, reset),
      headers,
    }
  }
  return { allowed: true, headers }
}
