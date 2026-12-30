import { type Usuario } from "@/modules/auth/domain/usuario.entity"
import {
  type AccesoUsuario,
  type IUserRepository,
} from "@/modules/auth/domain/usuario.repository"
import { toUsuarioEntity } from "@/modules/auth/infrastructure/mongoose/mongoose-user.mapper"
import { UserModel } from "@/modules/auth/infrastructure/mongoose/user.schema"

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

  async asignarAcceso(
    usuarioId: string,
    { rol, sedeIds }: AccesoUsuario
  ): Promise<void> {
    await UserModel.updateOne(
      { _id: usuarioId },
      { $set: { rol, sedeIds }, $unset: { sedeId: "" } },
      { strict: false }
    )
  }

  async actualizarNombre(usuarioId: string, nombre: string): Promise<void> {
    await UserModel.updateOne({ _id: usuarioId }, { $set: { name: nombre } })
  }

  async countByRol(rol: string): Promise<number> {
    return UserModel.countDocuments({ rol })
  }

  async countByRoles(): Promise<Record<string, number>> {
    const rows = await UserModel.aggregate<{ _id: string; total: number }>([
      { $group: { _id: "$rol", total: { $sum: 1 } } },
    ])
    return Object.fromEntries(rows.map((r) => [r._id, r.total]))
  }

  async migrarSedeIdASedeIds(): Promise<number> {
    const users = UserModel.collection
    const conSede = await users.updateMany(
      { sedeId: { $type: "string", $ne: "" } },
      [{ $set: { sedeIds: ["$sedeId"] } }, { $unset: "sedeId" }]
    )
    await users.updateMany({ sedeId: { $exists: true } }, [
      { $set: { sedeIds: { $ifNull: ["$sedeIds", []] } } },
      { $unset: "sedeId" },
    ])
    await users.updateMany(
      { sedeIds: { $exists: false } },
      { $set: { sedeIds: [] } }
    )
    return conSede.modifiedCount
  }
}
