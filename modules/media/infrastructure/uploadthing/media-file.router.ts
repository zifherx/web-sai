import { RegisterUploadedFileUseCase } from "@/modules/media/application/use-cases"
import { MongooseMediaRepository } from "@/modules/media/infrastructure/mongoose/mongoose-media.repository"
import { auth } from "@/shared/infrastructure/auth/better-auth.config"
import { hasPermission } from "@/shared/infrastructure/auth/permissions"
import { connectDB } from "@/shared/infrastructure/connection"
import { createUploadthing, type FileRouter } from "uploadthing/next"
import { UploadThingError } from "uploadthing/server"

export interface IUserMetadata {
  uploadedBy: string
}

export interface IFile {
  key: string
  ufsUrl: string
  name: string
  size: number
  type: string
}

const f = createUploadthing()

/**
 * Middleware de UploadThing: exige sesión (401) y permiso `media:create` (403).
 * Mismo criterio que la matriz RBAC usada por `apiHandler`.
 */
async function requireMediaCreate(req: Request) {
  const session = await auth.api.getSession({ headers: req.headers })
  if (!session) {
    throw new UploadThingError({
      code: "FORBIDDEN",
      message: "Debes iniciar sesión para subir archivos",
    })
  }
  if (!hasPermission(session.user.rol, { media: ["create"] })) {
    throw new UploadThingError({
      code: "FORBIDDEN",
      message: "No tienes permisos para subir archivos",
    })
  }
  return { uploadedBy: session.user.id }
}

async function persistUpload(metadata: IUserMetadata, file: IFile) {
  await connectDB()
  const repository = new MongooseMediaRepository()
  const useCase = new RegisterUploadedFileUseCase(repository)

  const saved = await useCase.execute({
    fileKey: file.key,
    fileUrl: file.ufsUrl,
    fileName: file.name,
    fileSize: file.size,
    fileType: file.type,
    uploadedBy: metadata.uploadedBy,
  })

  return { fileKey: file.key, fileUrl: file.ufsUrl, mediaFileId: saved.id }
}

export const mediaFileRouter = {
  imageUploader: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
    .middleware(({ req }) => requireMediaCreate(req))
    .onUploadComplete(async ({ metadata, file }) =>
      persistUpload(metadata, file)
    ),
  vehicleGallery: f({ image: { maxFileSize: "8MB", maxFileCount: 20 } })
    .middleware(({ req }) => requireMediaCreate(req))
    .onUploadComplete(async ({ metadata, file }) =>
      persistUpload(metadata, file)
    ),
  colorSwatch: f({ image: { maxFileSize: "2MB", maxFileCount: 1 } })
    .middleware(({ req }) => requireMediaCreate(req))
    .onUploadComplete(async ({ metadata, file }) =>
      persistUpload(metadata, file)
    ),
} satisfies FileRouter

export type MediaFileRouter = typeof mediaFileRouter
