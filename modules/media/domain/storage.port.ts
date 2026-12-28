export interface IStorageService {
  deleteFile(fileKey: string): Promise<void>
  deleteFiles(fileKeys: string[]): Promise<void>
  getFileUrl(fileKey: string): Promise<string>
  renameFile(fileKey: string, newName: string): Promise<void>
}
