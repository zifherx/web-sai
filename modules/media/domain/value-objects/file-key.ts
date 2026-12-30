import { MediaDomainError } from "@/modules/media/domain/media.errors"

export class FileKey {
  private readonly value: string

  private constructor(value: string) {
    this.value = value
  }

  static create(raw: string): FileKey {
    const trimmed = raw?.trim()
    if (!trimmed) {
      throw new MediaDomainError("FileKey no puede estar vacío")
    }
    return new FileKey(trimmed)
  }

  toString(): string {
    return this.value
  }

  equals(other: FileKey): boolean {
    return this.value === other.value
  }
}

/**
 * Extrae la key de UploadThing de una URL pública:
 * `https://<appId>.ufs.sh/f/<key>` o la antigua `https://utfs.io/f/<key>`.
 * Devuelve `null` si la URL no es de UploadThing (imágenes externas o locales).
 */
export function extractFileKey(url: string | null | undefined): string | null {
  if (!url) return null
  try {
    const parsed = new URL(url)
    const host = parsed.hostname
    if (host !== "utfs.io" && !host.endsWith(".ufs.sh")) return null
    const match = parsed.pathname.match(/^\/(?:a\/[^/]+\/)?f\/([^/?#]+)/)
    return match ? decodeURIComponent(match[1]) : null
  } catch {
    return null
  }
}
