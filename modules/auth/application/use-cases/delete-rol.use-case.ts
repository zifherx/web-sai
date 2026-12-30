import {
  RolDeSistemaError,
  RolEnUsoError,
  RolNoEncontradoError,
} from "@/modules/auth/domain/auth.errors"
import {
  type IRolAccessCache,
  type IRolRepository,
} from "@/modules/auth/domain/rol.repository"
import { type IUserRepository } from "@/modules/auth/domain/usuario.repository"

export class DeleteRolUseCase {
  constructor(
    private readonly roles: IRolRepository,
    private readonly usuarios: IUserRepository,
    private readonly cache: IRolAccessCache
  ) {}

  async execute(key: string): Promise<void> {
    const rol = await this.roles.findByKey(key)
    if (!rol) throw new RolNoEncontradoError(key)
    if (!rol.deletable) throw new RolDeSistemaError(key)

    const asignados = await this.usuarios.countByRol(key)
    if (asignados > 0) throw new RolEnUsoError(key, asignados)

    await this.roles.delete(key)
    this.cache.invalidate(key)
  }
}
