import { RegisterUploadedFileUseCase } from "@/modules/media/application/use-cases/register-uploaded-file.use-case"
import { MongooseMediaRepository } from "@/modules/media/infrastructure/mongoose/mongoose-media.repository"
import { auth } from "@/shared/infrastructure/auth/better-auth.config"
import {
  rolePermits,
  type PermissionRequest,
} from "@/shared/infrastructure/auth/permissions"
import { connectDB } from "@/shared/infrastructure/connection"
import { applyRateLimit } from "@/shared/presentation/http/rate-limit.guard"
import { type NextRequest } from "next/server"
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

async function requireUploadPermission(
  req: Request,
  permission: PermissionRequest
) {
  const session = await auth.api.getSession({ headers: req.headers })
  if (!session) {
    throw new UploadThingError({
      code: "FORBIDDEN",
      message: "Debes iniciar sesión para subir archivos",
    })
  }
  if (!(await rolePermits(String(session.user.rol ?? ""), permission))) {
    throw new UploadThingError({
      code: "FORBIDDEN",
      message: "No tienes permisos para subir archivos",
    })
  }
  const limit = await applyRateLimit(
    req as NextRequest,
    "authenticated",
    session.user.id
  )
  if (!limit.allowed) {
    throw new UploadThingError({
      code: "FORBIDDEN",
      message:
        "Demasiadas subidas seguidas. Espera un minuto e inténtalo de nuevo.",
    })
  }
  return { uploadedBy: session.user.id }
}

const requireMediaCreate = (req: Request) =>
  requireUploadPermission(req, { media: ["create"] })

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
  /** Subida desde la biblioteca de medios (varias imágenes a la vez). */
  mediaLibrary: f({ image: { maxFileSize: "4MB", maxFileCount: 10 } })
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
  /** PDF de bases de una campaña legal: no pasa por la biblioteca de medios. */
  legalAttachment: f({ pdf: { maxFileSize: "8MB", maxFileCount: 1 } })
    .middleware(({ req }) =>
      requireUploadPermission(req, { legalPromotion: ["update"] })
    )
    .onUploadComplete(({ file }) => ({ url: file.ufsUrl, name: file.name })),
} satisfies FileRouter

export type MediaFileRouter = typeof mediaFileRouter
