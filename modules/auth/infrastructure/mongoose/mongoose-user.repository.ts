import { type IUserRepository } from "@/modules/auth/application/ports/user-repository.port"
import { type Usuario } from "@/modules/auth/domain/usuario.entity"
import { toUsuarioEntity } from "@/modules/auth/infrastructure/mongoose/mongoose-user.mapper"
import { UserModel } from "@/modules/auth/infrastructure/mongoose/user.schema"
import { type RolUsuario } from "@/shared/domain/rol-usuario"

export class MongooseUserRepository implements IUserRepository {
  async findById(id: string): Promise<Usuario | null> {
    const doc = await UserModel.findById(id).lean()
    return doc ? toUsuarioEntity(doc) : null
  }

  async findByEmail(email: string): Promise<Usuario | null> {
    const doc = await UserModel.findOne({ email }).lean()
    return doc ? toUsuarioEntity(doc) : null
  }

  async findAll(): Promise<Usuario[]> {
    const docs = await UserModel.find().sort({ createdAt: -1 }).lean()
    return docs.map(toUsuarioEntity)
  }

  async existeAlgunUsuario(): Promise<boolean> {
    const existe = await UserModel.exists({})
    return existe !== null
  }

  async actualizarRol(usuarioId: string, rol: RolUsuario): Promise<void> {
    await UserModel.findByIdAndUpdate(
      usuarioId,
      { rol },
      { returnDocument: "after" }
    )
  }
}
