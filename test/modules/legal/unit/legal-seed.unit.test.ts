import {
  ALL_LEGAL_PATHS,
  legalPagePath,
} from "@/modules/legal/application/legal-public-paths"
import { LEGAL_SLUGS } from "@/modules/legal/domain/legal-page.entity"
import {
  buildLegalSeed,
  buildVehicleLegalNotesSeed,
} from "@/modules/legal/infrastructure/seed/legal-seed.data"
import { describe, expect, it } from "vitest"

describe("seed legal", () => {
  it("se construye desde las constantes actuales sin lanzar (B1)", () => {
    expect(() => buildLegalSeed()).not.toThrow()
    expect(() => buildVehicleLegalNotesSeed()).not.toThrow()
  })

  it("incluye las 4 páginas legales, una por slug", () => {
    const slugs = buildLegalSeed().pages.map((p) => p.slug)
    expect([...slugs].sort()).toEqual([...LEGAL_SLUGS].sort())
  })

  it("no repite slugs de promociones", () => {
    const slugs = buildLegalSeed().promotions.map((p) => p.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })
})

describe("rutas públicas legales (B2)", () => {
  it("terminos apunta a la URL real", () => {
    expect(legalPagePath("terminos")).toBe("/legal/terminos-condiciones")
  })

  it("cada slug tiene una ruta bajo /legal/", () => {
    expect(ALL_LEGAL_PATHS).toHaveLength(LEGAL_SLUGS.length)
    for (const path of ALL_LEGAL_PATHS)
      expect(path).toMatch(/^\/legal\/[a-z-]+$/)
  })
})
