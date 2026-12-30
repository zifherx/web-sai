import { RichContent, safeHref } from "@/components/legal/Rich-Content"
import { promotionPublicPaths } from "@/modules/legal/application/legal-public-paths"
import { DeleteLegalPromotionUseCase } from "@/modules/legal/application/use-cases/delete-legal-promotion.use-case"
import { GetPublicLegalPageUseCase } from "@/modules/legal/application/use-cases/get-public-legal-page.use-case"
import { GetPublicLegalPromotionUseCase } from "@/modules/legal/application/use-cases/get-public-legal-promotion.use-case"
import { ListPublicLegalPromotionSlugsUseCase } from "@/modules/legal/application/use-cases/list-public-legal-promotion-slugs.use-case"
import { LegalPageEntity } from "@/modules/legal/domain/legal-page.entity"
import { type ILegalPageRepository } from "@/modules/legal/domain/legal-page.repository"
import { LegalPromotionEntity } from "@/modules/legal/domain/legal-promotion.entity"
import { type ILegalPromotionRepository } from "@/modules/legal/domain/legal-promotion.repository"
import { LegalPromotionNotFoundError } from "@/modules/legal/domain/legal.errors"
import { buildLegalSeed } from "@/modules/legal/infrastructure/seed/legal-seed.data"
import { VersionedContent } from "@/shared/domain/content-versioning/versioned-content"
import { TiptapRichContentProcessor } from "@/shared/infrastructure/rich-text/tiptap-rich-content-processor"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

const NOW = new Date("2026-12-15T12:00:00Z")
const author = { userId: "u1", name: "Ana" }
const snapshot = (title: string) => ({
  title,
  content: { type: "doc", content: [{ type: "paragraph" }] } as const,
  plainText: "",
  seo: null,
})
const published = (title: string) =>
  VersionedContent.createPublished(snapshot(title), author, NOW)
const draftOnly = (title: string) =>
  VersionedContent.createDraft(snapshot(title), author, NOW)

function promo(
  slug: string,
  opts: { from?: string; to?: string; active?: boolean; draft?: boolean } = {}
) {
  return new LegalPromotionEntity(
    `id-${slug}`,
    slug,
    opts.draft ? draftOnly(slug) : published(slug),
    opts.from ? new Date(opts.from) : null,
    opts.to ? new Date(opts.to) : null,
    opts.active ?? true,
    1,
    null
  )
}

const ACTIVE = promo("vigente", {
  from: "2026-12-01T00:00:00-05:00",
  to: "2026-12-31T23:59:59-05:00",
})
const EXPIRED = promo("vencida", { from: "2026-10-01", to: "2026-11-05" })
const SCHEDULED = promo("programada", { from: "2027-01-10" })
const INACTIVE = promo("apagada", { active: false })
const UNPUBLISHED = promo("borrador", { draft: true })
const ALL = [ACTIVE, EXPIRED, SCHEDULED, INACTIVE, UNPUBLISHED]

function promotionsRepo(list = ALL): ILegalPromotionRepository {
  return {
    findAll: vi.fn(async () => list),
    findActivePublished: vi.fn(async () =>
      list.filter((p) => p.isActive && p.versioned.published)
    ),
    findById: vi.fn(),
    findBySlug: vi.fn(
      async (slug: string) => list.find((p) => p.slug === slug) ?? null
    ),
    nextOrder: vi.fn(),
    create: vi.fn(),
    saveVersioned: vi.fn(),
    updateSettings: vi.fn(),
    reorder: vi.fn(),
    delete: vi.fn(async (id: string) => list.find((p) => p.id === id) ?? null),
  }
}

describe("visibilidad de campañas (B4)", () => {
  it.each([
    [ACTIVE, true, true],
    [EXPIRED, false, true],
    [SCHEDULED, false, false],
    [INACTIVE, false, false],
    [UNPUBLISHED, false, false],
  ])("%s.slug → listado %s · página propia %s", (p, listed, ownPage) => {
    expect(p.isVisibleAt(NOW)).toBe(listed)
    expect(p.isPubliclyAccessibleAt(NOW)).toBe(ownPage)
  })
})

describe("GetPublicLegalPromotionUseCase (B3)", () => {
  const useCase = new GetPublicLegalPromotionUseCase(
    promotionsRepo(),
    () => NOW
  )

  it("devuelve una campaña vigente", async () => {
    const dto = await useCase.execute("vigente")
    expect(dto).toMatchObject({
      slug: "vigente",
      validity: "active",
      validTo: "2026-12-31",
    })
  })

  it("las bases vencidas siguen accesibles, marcadas como vencidas", async () => {
    expect((await useCase.execute("vencida")).validity).toBe("expired")
  })

  it.each(["programada", "apagada", "borrador", "no-existe"])(
    "%s → 404",
    async (slug) => {
      await expect(useCase.execute(slug)).rejects.toBeInstanceOf(
        LegalPromotionNotFoundError
      )
    }
  )
})

describe("ListPublicLegalPromotionSlugsUseCase", () => {
  it("lista vigentes y vencidas, no programadas ni apagadas", async () => {
    const slugs = await new ListPublicLegalPromotionSlugsUseCase(
      promotionsRepo(),
      () => NOW
    ).execute()
    expect(slugs.sort()).toEqual(["vencida", "vigente"])
  })
})

describe("GetPublicLegalPageUseCase", () => {
  it("el listado de /legal/promociones solo incluye las vigentes", async () => {
    const page = new LegalPageEntity(
      "p1",
      "promociones",
      published("Promociones")
    )
    const pages: ILegalPageRepository = {
      findAll: vi.fn(),
      findBySlug: vi.fn(async () => page),
      create: vi.fn(),
      saveVersioned: vi.fn(),
    }
    const dto = await new GetPublicLegalPageUseCase(
      pages,
      promotionsRepo(),
      { findPublishedForLegalPage: async () => [] },
      () => NOW
    ).execute("promociones")
    expect(dto.promotions.map((p) => p.slug)).toEqual(["vigente"])
  })
})

describe("invalidación de caché por campaña", () => {
  it("eliminar una campaña publicada revalida el listado, su página y el sitemap", async () => {
    const cache = { invalidatePaths: vi.fn() }
    await new DeleteLegalPromotionUseCase(
      promotionsRepo(),
      cache,
      () => NOW
    ).execute("id-vencida")
    expect(cache.invalidatePaths).toHaveBeenCalledWith(
      promotionPublicPaths("vencida")
    )
    expect(promotionPublicPaths("vencida")).toEqual([
      "/legal/promociones",
      "/legal/promociones/vencida",
      "/sitemap.xml",
    ])
  })
})

describe("seed legal con el procesador real", () => {
  const processor = new TiptapRichContentProcessor()
  const seed = buildLegalSeed()

  it.each(seed.pages.map((p) => [p.slug, p] as const))(
    "página %s es válida (perfil rich)",
    (_s, page) => {
      expect(() => processor.process(page.content, "rich")).not.toThrow()
    }
  )

  it.each(seed.promotions.map((p) => [p.slug, p] as const))(
    "campaña %s es válida (perfil rich-with-tables)",
    (_s, promotion) => {
      expect(() =>
        processor.process(promotion.content, "rich-with-tables")
      ).not.toThrow()
    }
  )

  it("incluye Monjaro y Navidad con su vigencia y SEO", () => {
    const navidad = seed.promotions.find(
      (p) => p.slug === "sorteo-navidad-en-marcha"
    )
    expect(navidad?.seo?.title).toContain("Navidad")
    expect(navidad?.validFrom?.toISOString()).toBe("2026-12-01T05:00:00.000Z")
    expect(seed.promotions.some((p) => p.slug === "sorteo-geely-monjaro")).toBe(
      true
    )
  })
})

describe("RichContent (renderer público)", () => {
  const html = (content: unknown) =>
    renderToStaticMarkup(createElement(RichContent, { content }))
  const doc = (...content: unknown[]) => ({ type: "doc", content })
  const text = (t: string, marks?: unknown[]) => ({
    type: "text",
    text: t,
    marks,
  })

  it("renderiza títulos, negritas, listas y sangría", () => {
    const out = html(
      doc(
        {
          type: "heading",
          attrs: { level: 2 },
          content: [text("1. Vigencia")],
        },
        {
          type: "paragraph",
          attrs: { indent: 1 },
          content: [text("Del "), text("01/12", [{ type: "bold" }])],
        },
        {
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [{ type: "paragraph", content: [text("uno")] }],
            },
          ],
        },
        {
          type: "orderedList",
          attrs: { type: "a", start: 2 },
          content: [
            {
              type: "listItem",
              content: [{ type: "paragraph", content: [text("b")] }],
            },
          ],
        }
      )
    )
    expect(out).toContain("<h2")
    expect(out).toContain('<strong class="font-semibold">01/12</strong>')
    expect(out).toContain("pl-4")
    expect(out).toContain("<ul")
    expect(out).toMatch(/<ol start="2"[^>]*list-style-type:lower-alpha/)
  })

  it("descarta enlaces peligrosos y nodos desconocidos", () => {
    const out = html(
      doc(
        {
          type: "paragraph",
          content: [
            text("x", [
              { type: "link", attrs: { href: "javascript:alert(1)" } },
            ]),
          ],
        },
        { type: "script", content: [text("alert(1)")] },
        {
          type: "paragraph",
          content: [
            text("y", [{ type: "link", attrs: { href: "https://sai.pe" } }]),
          ],
        }
      )
    )
    expect(out).not.toContain("javascript:")
    expect(out).not.toContain("alert(1)")
    expect(out).toContain('href="https://sai.pe"')
    expect(out).toContain('rel="noopener noreferrer"')
  })

  it("safeHref acepta rutas internas, http(s), mailto y tel", () => {
    expect(safeHref("/legal/promociones")).toBe("/legal/promociones")
    expect(safeHref("//evil.com")).toBeNull()
    expect(safeHref("mailto:a@b.pe")).toBe("mailto:a@b.pe")
    expect(safeHref("data:text/html,x")).toBeNull()
  })

  it("no renderiza nada si no es un documento", () => {
    expect(html({ type: "paragraph" })).toBe("")
  })
})
