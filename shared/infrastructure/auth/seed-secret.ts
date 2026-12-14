import { timingSafeEqual } from "node:crypto"

export function isValidSeedSecret(received: string | null): boolean {
  const expected = process.env.SEED_SECRET
  if (!expected || !received) return false
  const a = Buffer.from(received)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}
