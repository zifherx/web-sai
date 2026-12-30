export interface IStorageService {
  deleteFile(fileKey: string): Promise<void>
  deleteFiles(fileKeys: string[]): Promise<void>
  getFileUrl(fileKey: string): Promise<string>
  renameFile(fileKey: string, newName: string): Promise<void>
}

export interface StoredFile {
  key: string
  name: string
  size: number
  uploadedAt: Date
}

/** Listado del storage (UploadThing) para importar lo que aún no está en la biblioteca. */
export interface IStorageCatalog {
  listAll(): Promise<StoredFile[]>
  publicUrl(fileKey: string): string
}

/** Un archivo referenciado desde un registro del sitio (sede, portada, marca, vehículo). */
export interface MediaUsage {
  fileKey: string
  entityType: "marca" | "portada" | "sede" | "vehiculo"
  entityId: string
  fieldName: "imageUrl" | "galeria[].imageUrl" | "colores[].carColor"
}

export interface IMediaUsageScanner {
  scan(): Promise<MediaUsage[]>
}
