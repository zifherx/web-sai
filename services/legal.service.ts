import { httpClient } from "@/lib/http/axios.client"
import {
  type ContentRevisionDTO,
  type ContentRevisionSummaryDTO,
  type LegalPageDTO,
  type LegalPageSummaryDTO,
  type LegalPromotionDTO,
  type LegalPromotionSummaryDTO,
} from "@/modules/legal/application/dto/legal.dto"
import { type LegalSlug } from "@/modules/legal/domain/legal-page.entity"
import { type PromotionAttachment } from "@/modules/legal/domain/legal-promotion.entity"
import { type SeoMeta } from "@/shared/domain/content-versioning/versioned-content"
import { type APIResponse } from "@/types"

export interface SaveDraftPayload {
  title: string
  content: unknown
  seo: SeoMeta | null
  lockVersion: number
}

export interface PromotionSettingsPayload {
  validFrom: string | null
  validTo: string | null
  isActive: boolean
  attachment: PromotionAttachment | null
}

export interface CreatePromotionPayload extends PromotionSettingsPayload {
  slug: string
  title: string
}

const get = async <T>(url: string) =>
  (await httpClient.get<APIResponse<T>>(url)).data.data
const post = async <T>(url: string, body?: unknown) =>
  (await httpClient.post<APIResponse<T>>(url, body ?? {})).data.data
const put = async <T>(url: string, body: unknown) =>
  (await httpClient.put<APIResponse<T>>(url, body)).data.data
const patch = async <T>(url: string, body: unknown) =>
  (await httpClient.patch<APIResponse<T>>(url, body)).data.data

const page = (slug: LegalSlug) => `/legal/pages/${slug}`
const promo = (id: string) => `/legal/promotions/${id}`

export const legalService = {
  // ── Páginas ──────────────────────────────────────────────────────────────
  listPages: () => get<LegalPageSummaryDTO[]>("/legal/pages"),
  getPage: (slug: LegalSlug) => get<LegalPageDTO>(page(slug)),
  savePageDraft: (slug: LegalSlug, body: SaveDraftPayload) =>
    put<LegalPageDTO>(`${page(slug)}/draft`, body),
  publishPage: (slug: LegalSlug, lockVersion: number, note: string | null) =>
    post<LegalPageDTO>(`${page(slug)}/publish`, { lockVersion, note }),
  discardPageDraft: (slug: LegalSlug, lockVersion: number) =>
    post<LegalPageDTO>(`${page(slug)}/discard`, { lockVersion }),
  listPageRevisions: (slug: LegalSlug) =>
    get<ContentRevisionSummaryDTO[]>(`${page(slug)}/revisions`),
  getPageRevision: (slug: LegalSlug, revisionId: string) =>
    get<ContentRevisionDTO>(`${page(slug)}/revisions/${revisionId}`),
  restorePageRevision: (
    slug: LegalSlug,
    revisionId: string,
    lockVersion: number
  ) =>
    post<LegalPageDTO>(`${page(slug)}/revisions/${revisionId}/restore`, {
      lockVersion,
    }),

  // ── Campañas ─────────────────────────────────────────────────────────────
  listPromotions: () => get<LegalPromotionSummaryDTO[]>("/legal/promotions"),
  getPromotion: (id: string) => get<LegalPromotionDTO>(promo(id)),
  createPromotion: (body: CreatePromotionPayload) =>
    post<LegalPromotionDTO>("/legal/promotions", body),
  deletePromotion: async (id: string) =>
    (await httpClient.delete<APIResponse<LegalPromotionSummaryDTO>>(promo(id)))
      .data.data,
  reorderPromotions: (ids: string[]) =>
    patch<LegalPromotionSummaryDTO[]>("/legal/promotions/order", { ids }),
  savePromotionDraft: (id: string, body: SaveDraftPayload) =>
    put<LegalPromotionDTO>(`${promo(id)}/draft`, body),
  publishPromotion: (id: string, lockVersion: number, note: string | null) =>
    post<LegalPromotionDTO>(`${promo(id)}/publish`, { lockVersion, note }),
  discardPromotionDraft: (id: string, lockVersion: number) =>
    post<LegalPromotionDTO>(`${promo(id)}/discard`, { lockVersion }),
  updatePromotionSettings: (id: string, body: PromotionSettingsPayload) =>
    patch<LegalPromotionDTO>(`${promo(id)}/settings`, body),
  listPromotionRevisions: (id: string) =>
    get<ContentRevisionSummaryDTO[]>(`${promo(id)}/revisions`),
  getPromotionRevision: (id: string, revisionId: string) =>
    get<ContentRevisionDTO>(`${promo(id)}/revisions/${revisionId}`),
  restorePromotionRevision: (
    id: string,
    revisionId: string,
    lockVersion: number
  ) =>
    post<LegalPromotionDTO>(`${promo(id)}/revisions/${revisionId}/restore`, {
      lockVersion,
    }),
}
