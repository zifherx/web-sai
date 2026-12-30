import { DeleteManyMediaFilesUseCase } from "@/modules/media/application/use-cases/delete-many-media-files.use-case"
import { DeleteMediaFileUseCase } from "@/modules/media/application/use-cases/delete-media-file.use-case"
import { SyncMediaLibraryUseCase } from "@/modules/media/application/use-cases/sync-media-library.use-case"
import { MediaFile } from "@/modules/media/domain/media-file.entity"
import { MediaFileInUseError } from "@/modules/media/domain/media.errors"
import type { IMediaRepository } from "@/modules/media/domain/media.repository"
import type {
  IMediaUsageScanner,
  IStorageCatalog,
  IStorageService,
} from "@/modules/media/domain/storage.port"
import { extractFileKey } from "@/modules/media/domain/value-objects/file-key"
import { escapeRegex } from "@/shared/infrastructure/mongoose/escape-regex"
import { describe, expect, it, vi } from "vitest"

function media(
  key: string,
  entityType: MediaFile["entityType"] = "unassigned"
) {
  return new MediaFile({
    id: `id-${key}`,
    fileKey: key,
    fileUrl: `https://app1.ufs.sh/f/${key}`,
    fileName: `${key}.jpg`,
    fileSize: 100,
    fileType: "image/jpeg",
    entityType,
    entityId: entityType === "unassigned" ? "" : "65a1b2c3d4e5f6a7b8c9d001",
    fieldName: entityType === "unassigned" ? "" : "imageUrl",
    uploadedBy: "u1",
    createdAt: new Date(),
    updatedAt: new Date(),
  })
}

function fakeRepo(files: MediaFile[]): IMediaRepository {
  const store = new Map(files.map((f) => [f.fileKey, f]))
  return {
    findById: vi.fn(
      async (id) => [...store.values()].find((f) => f.id === id) ?? null
    ),
    findByFileKey: vi.fn(async (key) => store.get(key) ?? null),
    findAllFileKeys: vi.fn(async () => new Set(store.keys())),
    findMany: vi.fn(async () => [...store.values()]),
    findByEntity: vi.fn(async () => []),
    count: vi.fn(async () => store.size),
    save: vi.fn(async (f) => {
      store.set(f.fileKey, f)
      return f
    }),
    update: vi.fn(async (f) => {
      store.set(f.fileKey, f)
      return f
    }),
    delete: vi.fn(async () => {}),
    deleteMany: vi.fn(async () => {}),
  }
}

const storage: IStorageService = {
  deleteFile: vi.fn(async () => {}),
  deleteFiles: vi.fn(async () => {}),
  getFileUrl: vi.fn(async () => ""),
  renameFile: vi.fn(async () => {}),
}

describe("extractFileKey", () => {
  it("reconoce URLs de UploadThing (ufs.sh y utfs.io)", () => {
    expect(extractFileKey("https://abc123.ufs.sh/f/KEY_1.jpg")).toBe(
      "KEY_1.jpg"
    )
    expect(extractFileKey("https://utfs.io/f/KEY2")).toBe("KEY2")
    expect(extractFileKey("https://utfs.io/a/abc123/f/KEY3")).toBe("KEY3")
  })

  it("ignora imágenes externas, locales o vacías", () => {
    expect(extractFileKey("https://cdn.otro.com/f/x.jpg")).toBeNull()
    expect(extractFileKey("/images/sedes/placeholder.svg")).toBeNull()
    expect(extractFileKey("")).toBeNull()
    expect(extractFileKey(undefined)).toBeNull()
  })
})

describe("SyncMediaLibraryUseCase", () => {
  it("importa lo que falta, vincula los usados y reporta referencias rotas", async () => {
    const repo = fakeRepo([media("ya-registrada")])
    const catalog: IStorageCatalog = {
      listAll: vi.fn(async () => [
        {
          key: "ya-registrada",
          name: "a.jpg",
          size: 1,
          uploadedAt: new Date(),
        },
        { key: "nueva-1", name: "logo.png", size: 2, uploadedAt: new Date() },
        { key: "nueva-2", name: "foto.webp", size: 3, uploadedAt: new Date() },
      ]),
      publicUrl: (key) => `https://app1.ufs.sh/f/${key}`,
    }
    const scanner: IMediaUsageScanner = {
      scan: vi.fn(async () => [
        {
          fileKey: "nueva-1",
          entityType: "sede" as const,
          entityId: "s1",
          fieldName: "imageUrl" as const,
        },
        // El mismo archivo en otro registro: se vincula solo al primero.
        {
          fileKey: "nueva-1",
          entityType: "portada" as const,
          entityId: "p1",
          fieldName: "imageUrl" as const,
        },
        {
          fileKey: "borrada",
          entityType: "marca" as const,
          entityId: "m1",
          fieldName: "imageUrl" as const,
        },
      ]),
    }

    const result = await new SyncMediaLibraryUseCase(
      repo,
      catalog,
      scanner
    ).execute("admin")

    expect(result).toEqual({
      enStorage: 3,
      importados: 2,
      vinculados: 1,
      referenciasRotas: [
        { entityType: "marca", entityId: "m1", fileKey: "borrada" },
      ],
    })
    const vinculada = await repo.findByFileKey("nueva-1")
    expect(vinculada).toMatchObject({ entityType: "sede", entityId: "s1" })
    expect((await repo.findByFileKey("nueva-2"))?.fileType).toBe("image/webp")
  })

  it("es idempotente: una segunda pasada no importa ni vincula nada", async () => {
    const repo = fakeRepo([media("k1", "sede")])
    const catalog: IStorageCatalog = {
      listAll: vi.fn(async () => [
        { key: "k1", name: "k1.jpg", size: 1, uploadedAt: new Date() },
      ]),
      publicUrl: (key) => key,
    }
    const scanner: IMediaUsageScanner = {
      scan: vi.fn(async () => [
        {
          fileKey: "k1",
          entityType: "portada" as const,
          entityId: "p9",
          fieldName: "imageUrl" as const,
        },
      ]),
    }
    const result = await new SyncMediaLibraryUseCase(
      repo,
      catalog,
      scanner
    ).execute("admin")
    expect(result.importados).toBe(0)
    expect(result.vinculados).toBe(0)
    // No reasigna un archivo que ya tiene entidad.
    expect((await repo.findByFileKey("k1"))?.entityType).toBe("sede")
  })
})

describe("Eliminar archivos en uso", () => {
  it("un archivo vinculado no se borra (409) y no toca UploadThing", async () => {
    const repo = fakeRepo([media("k1", "sede")])
    await expect(
      new DeleteMediaFileUseCase(repo, storage).execute({
        mediaFileId: "id-k1",
      })
    ).rejects.toBeInstanceOf(MediaFileInUseError)
    expect(storage.deleteFile).not.toHaveBeenCalled()
  })

  it("borrado masivo: si uno está en uso, no se borra ninguno", async () => {
    const repo = fakeRepo([media("libre"), media("usada", "portada")])
    await expect(
      new DeleteManyMediaFilesUseCase(repo, storage).execute({
        mediaFileIds: ["id-libre", "id-usada"],
      })
    ).rejects.toBeInstanceOf(MediaFileInUseError)
    expect(storage.deleteFiles).not.toHaveBeenCalled()
  })

  it("un archivo sin asignar sí se borra", async () => {
    const repo = fakeRepo([media("libre")])
    await new DeleteMediaFileUseCase(repo, storage).execute({
      mediaFileId: "id-libre",
    })
    expect(storage.deleteFile).toHaveBeenCalledWith("libre")
  })
})

describe("escapeRegex", () => {
  it("neutraliza patrones (ReDoS / regex inválida)", () => {
    const pattern = new RegExp(escapeRegex("(a+)+$ [x"), "i")
    expect(pattern.test("(a+)+$ [x")).toBe(true)
    expect(pattern.test("aaaa")).toBe(false)
  })
})
