import {
  type RolResponseDTO,
  toRolDTO,
} from "@/modules/auth/application/dto/rol.dto"
import { type IRolRepository } from "@/modules/auth/domain/rol.repository"
import { type IUserRepository } from "@/modules/auth/domain/usuario.repository"

export class ListRolesUseCase {
  constructor(
    private readonly roles: IRolRepository,
    private readonly usuarios: IUserRepository
  ) {}

  async execute(): Promise<RolResponseDTO[]> {
    const [roles, conteo] = await Promise.all([
      this.roles.findAll(),
      this.usuarios.countByRoles(),
    ])
    return roles.map((rol) => toRolDTO(rol, conteo[rol.key] ?? 0))
  }
}
