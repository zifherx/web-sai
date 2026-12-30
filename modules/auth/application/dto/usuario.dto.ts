import { type Usuario } from "@/modules/auth/domain/usuario.entity"

export interface IUsuario {
  id: string
  email: string
  nombre: string
  rol: string
  sedeIds: string[]
}

export function toUsuarioDTO(usuario: Usuario): IUsuario {
  return {
    id: usuario.id,
    email: usuario.email,
    nombre: usuario.nombre,
    rol: usuario.rol,
    sedeIds: [...usuario.sedeIds],
  }
}
