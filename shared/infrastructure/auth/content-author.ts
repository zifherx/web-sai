import { type ContentAuthor } from "@/shared/domain/content-versioning/versioned-content"
import { type SesionUsuario } from "@/shared/infrastructure/auth/resolve-sesion"

export function toContentAuthor(sesion: SesionUsuario): ContentAuthor {
  return { userId: sesion.usuarioId, name: sesion.nombre }
}
