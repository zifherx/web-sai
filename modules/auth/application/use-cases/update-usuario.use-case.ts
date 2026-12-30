import { type UpdateUsuarioInput } from "@/modules/auth/application/dto/create-usuario.dto"
import {
  type IUsuario,
  toUsuarioDTO,
} from "@/modules/auth/application/dto/usuario.dto"
import { type IAuthPort } from "@/modules/auth/application/ports/auth.port"
import { validarAccesoUsuario } from "@/modules/auth/application/use-cases/validar-acceso-usuario"
import {
  AutoModificacionError,
  UltimoAdminError,
  UsuarioNoEncontradoError,
} from "@/modules/auth/domain/auth.errors"
import { type IRolRepository } from "@/modules/auth/domain/rol.repository"
import { type IUserRepository } from "@/modules/auth/domain/usuario.repository"
import { ADMIN_ROL_KEY } from "@/shared/domain/authorization/system-roles"

export class UpdateUsuarioUseCase {
  constructor(
    private readonly authPort: IAuthPort,
    private readonly userRepository: IUserRepository,
    private readonly rolRepository: IRolRepository
  ) {}

  async execute(
    usuarioId: string,
    input: UpdateUsuarioInput,
    actorId: string
  ): Promise<IUsuario> {
    const actual = await this.userRepository.findById(usuarioId)
    if (!actual) throw new UsuarioNoEncontradoError(usuarioId)

    const { acceso } = await validarAccesoUsuario(
      this.rolRepository,
      input.rol,
      input.sedeIds
    )

    const cambiaRol = acceso.rol !== actual.rol
    if (cambiaRol && usuarioId === actorId) throw new AutoModificacionError()
    if (cambiaRol && actual.rol === ADMIN_ROL_KEY) {
      const admins = await this.userRepository.countByRol(ADMIN_ROL_KEY)
      if (admins <= 1) throw new UltimoAdminError()
    }

    const cambiaSedes = !mismasSedes(actual.sedeIds, acceso.sedeIds)

    if (input.nombre && input.nombre !== actual.nombre) {
      await this.userRepository.actualizarNombre(usuarioId, input.nombre)
    }
    if (cambiaRol || cambiaSedes) {
      await this.userRepository.asignarAcceso(usuarioId, acceso)
      await this.authPort.revocarSesiones(usuarioId)
    }

    const usuario = await this.userRepository.findById(usuarioId)
    if (!usuario) throw new UsuarioNoEncontradoError(usuarioId)
    return toUsuarioDTO(usuario)
  }
}

function mismasSedes(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false
  const set = new Set(a)
  return b.every((id) => set.has(id))
}
