import { type MediaEntityType } from "@/types"

export const MEDIA_ENTITY_LABEL: Record<MediaEntityType, string> = {
  marca: "Marca",
  portada: "Portada",
  sede: "Sede",
  vehiculo: "Vehículo",
  unassigned: "Sin asignar",
}

export function formatBytes(bytes: number): string {
  if (!bytes) return "—"
  const units = ["B", "KB", "MB", "GB"]
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), 3)
  return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : 1)} ${units[i]}`
}

export function isImage(fileType: string): boolean {
  return fileType.startsWith("image/")
}
