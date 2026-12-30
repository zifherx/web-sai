import {
  captureCampaignAttribution,
  resolveCampaignAttribution,
} from "@/shared/infrastructure/analytics/campaign-attribution"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const META_SEARCH =
  "?utm_source=facebook&utm_medium=paid_social&utm_campaign=navidad&utm_term=trujillo&utm_content=video-1&fbclid=abc"

const META_CAMPAIGN = {
  utmSource: "facebook",
  utmMedium: "paid_social",
  utmCampaign: "navidad",
  utmTerm: "trujillo",
  utmContent: "video-1",
}

function stubStorage() {
  const store = new Map<string, string>()
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
    },
  })
}

describe("campaign-attribution", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    stubStorage()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  describe("captureCampaignAttribution", () => {
    it("conserva la campaña aunque la URL siguiente no traiga UTMs", () => {
      captureCampaignAttribution(META_SEARCH)
      captureCampaignAttribution("?marca=hyundai")

      expect(resolveCampaignAttribution({})).toEqual(META_CAMPAIGN)
    })

    it("reemplaza la campaña con el último clic", () => {
      captureCampaignAttribution(META_SEARCH)
      captureCampaignAttribution("?utm_source=google")

      expect(resolveCampaignAttribution({})).toEqual({ utmSource: "google" })
    })

    it("descarta la campaña anterior ante un clic de anuncio sin UTMs", () => {
      captureCampaignAttribution(META_SEARCH)
      captureCampaignAttribution("?gclid=xyz")

      expect(resolveCampaignAttribution({})).toEqual({})
    })
  })

  describe("resolveCampaignAttribution", () => {
    it("prioriza las UTMs de la URL actual", () => {
      captureCampaignAttribution(META_SEARCH)

      expect(resolveCampaignAttribution({ utmSource: "tiktok" })).toEqual({
        utmSource: "tiktok",
      })
    })

    it("ignora una campaña con más de 30 días", () => {
      captureCampaignAttribution(META_SEARCH)
      vi.advanceTimersByTime(31 * 24 * 60 * 60 * 1000)

      expect(resolveCampaignAttribution({})).toEqual({})
    })

    it("no lanza error si el storage está bloqueado", () => {
      vi.stubGlobal("window", {
        get localStorage(): Storage {
          throw new Error("SecurityError")
        },
      })

      expect(() => captureCampaignAttribution(META_SEARCH)).not.toThrow()
      expect(resolveCampaignAttribution({})).toEqual({})
    })
  })
})
