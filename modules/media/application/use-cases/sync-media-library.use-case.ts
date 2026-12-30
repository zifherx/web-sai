import { MediaFile } from "@/modules/media/domain/media-file.entity"
import type { IMediaRepository } from "@/modules/media/domain/media.repository"
import type {
  IMediaUsageScanner,
  IStorageCatalog,
} from "@/modules/media/domain/storage.port"

export interface SyncMediaLibraryResult {
  /** Archivos en UploadThing. */
  enStorage: number
  /** Archivos que no estaban en la biblioteca y se importaron. */
  importados: number
  /** Archivos sin asignar que se vincularon al registro que los usa. */
  vinculados: number
  /** Referencias a archivos que ya no existen en UploadThing (máx. 50). */
  referenciasRotas: { entityType: string; entityId: string; fileKey: string }[]
}

const IMAGE_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
  svg: "image/svg+xml",
  pdf: "application/pdf",
}

function guessType(name: string): string {
  const ext = name.split(".").pop()?.toLowerCase() ?? ""
  return IMAGE_TYPES[ext] ?? "application/octet-stream"
}

/**
 * Centraliza en la biblioteca todo lo que ya existe en UploadThing.
 * Idempotente:
 * 1. Importa los archivos del storage que no tienen registro.
 * 2. Vincula cada archivo sin asignar al registro que lo usa (sede, portada,
 *    marca o vehículo), para saber qué está en uso y no borrarlo por error.
 * No reasigna archivos que ya tienen entidad ni borra nada.
 */
export class SyncMediaLibraryUseCase {
  constructor(
    private readonly repository: IMediaRepository,
    private readonly catalog: IStorageCatalog,
    private readonly scanner: IMediaUsageScanner
  ) {}

  async execute(actorId: string): Promise<SyncMediaLibraryResult> {
    const [stored, registered] = await Promise.all([
      this.catalog.listAll(),
      this.repository.findAllFileKeys(),
    ])

    let importados = 0
    for (const file of stored) {
      if (registered.has(file.key)) continue
      await this.repository.save(
        new MediaFile({
          id: "",
          fileKey: file.key,
          fileUrl: this.catalog.publicUrl(file.key),
          fileName: file.name,
          fileSize: file.size,
          fileType: guessType(file.name),
          entityType: "unassigned",
          entityId: "",
          fieldName: "",
          uploadedBy: `sync:${actorId}`,
          createdAt: file.uploadedAt,
          updatedAt: file.uploadedAt,
        })
      )
      registered.add(file.key)
      importados++
    }

    const storedKeys = new Set(stored.map((f) => f.key))
    const usages = await this.scanner.scan()
    const referenciasRotas: SyncMediaLibraryResult["referenciasRotas"] = []
    let vinculados = 0
    const vistos = new Set<string>()

    for (const usage of usages) {
      if (!storedKeys.has(usage.fileKey) && !registered.has(usage.fileKey)) {
        if (referenciasRotas.length < 50) {
          referenciasRotas.push({
            entityType: usage.entityType,
            entityId: usage.entityId,
            fileKey: usage.fileKey,
          })
        }
        continue
      }
      // Un archivo usado en varios registros se vincula al primero.
      if (vistos.has(usage.fileKey)) continue
      vistos.add(usage.fileKey)

      const media = await this.repository.findByFileKey(usage.fileKey)
      if (!media || media.isAssigned()) continue
      await this.repository.update(
        media.assign(usage.entityType, usage.entityId, usage.fieldName)
      )
      vinculados++
    }

    return {
      enStorage: stored.length,
      importados,
      vinculados,
      referenciasRotas,
    }
  }
}
