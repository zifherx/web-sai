import {
  type IUsuario,
  toUsuarioDTO,
} from "@/modules/auth/application/dto/usuario.dto"
import { type IUserRepository } from "@/modules/auth/domain/usuario.repository"

export class ListUsuariosUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(): Promise<IUsuario[]> {
    const usuarios = await this.userRepository.findAll()
    return usuarios.map(toUsuarioDTO)
  }
}
