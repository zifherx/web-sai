import {
  type RolResponseDTO,
  toRolDTO,
  type UpdateRolDTO,
} from "@/modules/auth/application/dto/rol.dto"
import {
  RolNoEditableError,
  RolNoEncontradoError,
  RolVersionConflictError,
} from "@/modules/auth/domain/auth.errors"
import {
  type IRolAccessCache,
  type IRolRepository,
} from "@/modules/auth/domain/rol.repository"
import { type IUserRepository } from "@/modules/auth/domain/usuario.repository"

export class UpdateRolUseCase {
  constructor(
    private readonly roles: IRolRepository,
    private readonly usuarios: IUserRepository,
    private readonly cache: IRolAccessCache
  ) {}

  async execute(
    key: string,
    dto: UpdateRolDTO,
    actorId: string
  ): Promise<RolResponseDTO> {
    const actual = await this.roles.findByKey(key)
    if (!actual) throw new RolNoEncontradoError(key)
    if (!actual.editable) throw new RolNoEditableError()

    const updated = await this.roles.update(key, dto.lockVersion, {
      name: dto.name,
      description: dto.description,
      permissions: dto.permissions,
      sedeScoped: dto.sedeScoped,
      updatedBy: actorId,
    })
    if (!updated) throw new RolVersionConflictError()

    this.cache.invalidate(key)
    return toRolDTO(updated, await this.usuarios.countByRol(key))
  }
}
