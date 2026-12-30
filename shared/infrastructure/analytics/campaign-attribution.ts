export interface CampaignAttribution {
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  utmTerm?: string
  utmContent?: string
}

interface StoredAttribution {
  data: CampaignAttribution
  savedAt: number
}

const STORAGE_KEY = "sai_campaign"
const TTL_MS = 30 * 24 * 60 * 60 * 1000
const MAX_LENGTH = 300
const CLICK_IDS = ["fbclid", "gclid", "gbraid", "wbraid", "ttclid"]

export function captureCampaignAttribution(search: string): void {
  try {
    const params = new URLSearchParams(search)
    const read = (key: string) =>
      params.get(key)?.trim().slice(0, MAX_LENGTH) || undefined

    const utmSource = read("utm_source")

    if (!utmSource) {
      // Clic de anuncio sin UTMs: la campaña anterior ya no es la correcta
      if (CLICK_IDS.some((key) => params.has(key))) {
        window.localStorage.removeItem(STORAGE_KEY)
      }
      return
    }

    const stored: StoredAttribution = {
      data: {
        utmSource,
        utmMedium: read("utm_medium"),
        utmCampaign: read("utm_campaign"),
        utmTerm: read("utm_term"),
        utmContent: read("utm_content"),
      },
      savedAt: Date.now(),
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
  } catch {
    // Storage bloqueado: la atribución nunca debe romper la web
  }
}

/** Usa las UTMs de la URL actual; si no trae, las guardadas al aterrizar. */
export function resolveCampaignAttribution(
  fromUrl: CampaignAttribution
): CampaignAttribution {
  if (fromUrl.utmSource) return fromUrl

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fromUrl

    const { data, savedAt } = JSON.parse(raw) as StoredAttribution
    return Date.now() - savedAt < TTL_MS ? data : fromUrl
  } catch {
    return fromUrl
  }
}
