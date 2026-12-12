/* eslint-disable @typescript-eslint/no-explicit-any */
import { Usuario } from "@/modules/auth/domain/usuario.entity"
import { isRolUsuario, ROL_USUARIO_DEFAULT } from "@/shared/domain/rol-usuario"

export function toUsuarioEntity(doc: any): Usuario {
  return new Usuario(
    doc._id.toString(),
    doc.email,
    doc.name,
    isRolUsuario(doc.rol) ? doc.rol : ROL_USUARIO_DEFAULT,
    doc.sedeId ?? null
  )
}
