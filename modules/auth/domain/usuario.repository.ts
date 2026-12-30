import { type Usuario } from "@/modules/auth/domain/usuario.entity"

export interface IUserRepository {
  findById(id: string): Promise<Usuario | null>
  findByEmail(email: string): Promise<Usuario | null>
  findAll(): Promise<Usuario[]>
  existeAlgunUsuario(): Promise<boolean>
  asignarAcceso(usuarioId: string, acceso: AccesoUsuario): Promise<void>
  actualizarNombre(usuarioId: string, nombre: string): Promise<void>
  countByRol(rol: string): Promise<number>
  countByRoles(): Promise<Record<string, number>>
  migrarSedeIdASedeIds(): Promise<number>
}

export interface AccesoUsuario {
  rol: string
  sedeIds: string[]
}
