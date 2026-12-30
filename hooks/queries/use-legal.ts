import { legalKeys } from "@/hooks/query-keys"
import { type LegalSlug } from "@/modules/legal/domain/legal-page.entity"
import { legalService } from "@/services/legal.service"
import { useQuery } from "@tanstack/react-query"

export function useLegalPages() {
  return useQuery({
    queryKey: legalKeys.pages(),
    queryFn: legalService.listPages,
  })
}

export function useLegalPage(slug: LegalSlug) {
  return useQuery({
    queryKey: legalKeys.page(slug),
    queryFn: () => legalService.getPage(slug),
  })
}

export function useLegalPageRevisions(slug: LegalSlug) {
  return useQuery({
    queryKey: legalKeys.pageRevisions(slug),
    queryFn: () => legalService.listPageRevisions(slug),
  })
}

export function useLegalPromotions() {
  return useQuery({
    queryKey: legalKeys.promotions(),
    queryFn: legalService.listPromotions,
  })
}

export function useLegalPromotion(id: string) {
  return useQuery({
    queryKey: legalKeys.promotion(id),
    queryFn: () => legalService.getPromotion(id),
  })
}

export function useLegalPromotionRevisions(id: string) {
  return useQuery({
    queryKey: legalKeys.promotionRevisions(id),
    queryFn: () => legalService.listPromotionRevisions(id),
  })
}
