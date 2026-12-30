import { Usuario } from "@/modules/auth/domain/usuario.entity"
import { type UserDocument } from "@/modules/auth/infrastructure/mongoose/user.schema"
import { type Types } from "mongoose"

export type UserLean = Pick<UserDocument, "name" | "email" | "rol"> & {
  _id: Types.ObjectId | string
  sedeIds?: unknown
}

export function toUsuarioEntity(doc: UserLean): Usuario {
  return new Usuario(
    doc._id.toString(),
    doc.email,
    doc.name,
    doc.rol ?? "",
    Array.isArray(doc.sedeIds)
      ? doc.sedeIds.filter((id): id is string => typeof id === "string")
      : []
  )
}
