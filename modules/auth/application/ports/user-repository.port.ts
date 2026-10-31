import { type Usuario } from "@/modules/auth/domain/usuario.entity"
import { type RolUsuario } from "@/shared/domain/rol-usuario"

export interface IUserRepository {
  findById(id: string): Promise<Usuario | null>
  findByEmail(email: string): Promise<Usuario | null>
  findAll(): Promise<Usuario[]>
  existeAlgunUsuario(): Promise<boolean>
  actualizarRol(usuarioId: string, rol: RolUsuario): Promise<void>
}
