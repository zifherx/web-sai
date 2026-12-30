import { type IRolRepository } from "@/modules/auth/domain/rol.repository"
import { type IUserRepository } from "@/modules/auth/domain/usuario.repository"
import { SYSTEM_ROLES } from "@/shared/domain/authorization/system-roles"

export interface SeedRolesResult {
  creados: string[]
  existentes: string[]
  usuariosMigrados: number
}

export class SeedRolesUseCase {
  constructor(
    private readonly roles: IRolRepository,
    private readonly usuarios: IUserRepository
  ) {}

  async execute(): Promise<SeedRolesResult> {
    const creados: string[] = []
    const existentes: string[] = []

    for (const def of SYSTEM_ROLES) {
      if (await this.roles.findPersistedByKey(def.key)) {
        existentes.push(def.key)
        continue
      }
      await this.roles.create({
        key: def.key,
        name: def.name,
        description: def.description,
        permissions: def.permissions,
        sedeScoped: def.sedeScoped,
        system: true,
        createdBy: "seed",
      })
      creados.push(def.key)
    }

    const usuariosMigrados = await this.usuarios.migrarSedeIdASedeIds()
    return { creados, existentes, usuariosMigrados }
  }
}
