import type {
  IStorageCatalog,
  StoredFile,
} from "@/modules/media/domain/storage.port"
import {
  getUploadThingAppId,
  getUTApi,
} from "@/modules/media/infrastructure/uploadthing/ut-api.singleton"

const PAGE_SIZE = 500
const MAX_PAGES = 40 // tope de seguridad: 20.000 archivos

export class UploadThingCatalogService implements IStorageCatalog {
  async listAll(): Promise<StoredFile[]> {
    const api = getUTApi()
    const files: StoredFile[] = []
    for (let page = 0; page < MAX_PAGES; page++) {
      const result = await api.listFiles({
        limit: PAGE_SIZE,
        offset: page * PAGE_SIZE,
      })
      for (const file of result.files) {
        if (file.status !== "Uploaded") continue
        files.push({
          key: file.key,
          name: file.name,
          size: file.size,
          uploadedAt: new Date(file.uploadedAt),
        })
      }
      if (!result.hasMore) break
    }
    return files
  }

  publicUrl(fileKey: string): string {
    return `https://${getUploadThingAppId()}.ufs.sh/f/${encodeURIComponent(fileKey)}`
  }
}
