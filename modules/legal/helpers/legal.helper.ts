import { timingSafeEqual } from "node:crypto"

export type SlugContext = { params: Promise<{ slug: string }> }
export type PromotionContext = { params: Promise<{ promotionId: string }> }
export type SlugRevisionContext = {
  params: Promise<{ slug: string; revisionId: string }>
}
export type PromotionRevisionContext = {
  params: Promise<{ promotionId: string; revisionId: string }>
}
