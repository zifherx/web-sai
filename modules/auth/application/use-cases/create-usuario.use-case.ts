import {
  type CreateUsuarioInput,
  type CreateUsuarioOutput,
} from "@/modules/auth/application/dto/create-usuario.dto"
import { toUsuarioDTO } from "@/modules/auth/application/dto/usuario.dto"
import { type IAuthPort } from "@/modules/auth/application/ports/auth.port"
import { validarAccesoUsuario } from "@/modules/auth/application/use-cases/validar-acceso-usuario"
import {
  UsuarioNoEncontradoError,
  UsuarioYaExisteError,
} from "@/modules/auth/domain/auth.errors"
import { type IRolRepository } from "@/modules/auth/domain/rol.repository"
import { type IUserRepository } from "@/modules/auth/domain/usuario.repository"

export class CreateUsuarioUseCase {
  constructor(
    private readonly authPort: IAuthPort,
    private readonly userRepository: IUserRepository,
    private readonly rolRepository: IRolRepository
  ) {}

  async execute(input: CreateUsuarioInput): Promise<CreateUsuarioOutput> {
    const { acceso } = await validarAccesoUsuario(
      this.rolRepository,
      input.rol,
      input.sedeIds
    )

    const existente = await this.userRepository.findByEmail(input.email)
    if (existente) throw new UsuarioYaExisteError(input.email)

    const { usuarioId } = await this.authPort.signUp({
      email: input.email,
      password: input.password,
      name: input.nombre,
    })

    await this.userRepository.asignarAcceso(usuarioId, acceso)

    const usuario = await this.userRepository.findById(usuarioId)
    if (!usuario) throw new UsuarioNoEncontradoError(usuarioId)

    return { usuario: toUsuarioDTO(usuario) }
  }
}
