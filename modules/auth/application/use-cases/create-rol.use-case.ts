import {
  type CreateRolDTO,
  type RolResponseDTO,
  toRolDTO,
} from "@/modules/auth/application/dto/rol.dto"
import { RolYaExisteError } from "@/modules/auth/domain/auth.errors"
import { type IRolRepository } from "@/modules/auth/domain/rol.repository"
import { isSystemRoleKey } from "@/shared/domain/authorization/system-roles"

export class CreateRolUseCase {
  constructor(private readonly roles: IRolRepository) {}

  async execute(dto: CreateRolDTO, actorId: string): Promise<RolResponseDTO> {
    if (isSystemRoleKey(dto.key) || (await this.roles.findByKey(dto.key))) {
      throw new RolYaExisteError(dto.key)
    }
    const created = await this.roles.create({
      key: dto.key,
      name: dto.name,
      description: dto.description,
      permissions: dto.permissions,
      sedeScoped: dto.sedeScoped,
      system: false,
      createdBy: actorId,
    })
    return toRolDTO(created, 0)
  }
}
