import { CreateRolUseCase } from "@/modules/auth/application/use-cases/create-rol.use-case"
import { CreateUsuarioUseCase } from "@/modules/auth/application/use-cases/create-usuario.use-case"
import { DeleteRolUseCase } from "@/modules/auth/application/use-cases/delete-rol.use-case"
import { ListRolesUseCase } from "@/modules/auth/application/use-cases/list-roles.use-case"
import { ListUsuariosUseCase } from "@/modules/auth/application/use-cases/list-usuarios.use-case"
import { LoginUseCase } from "@/modules/auth/application/use-cases/login.use-case"
import { LogoutUseCase } from "@/modules/auth/application/use-cases/logout.use-case"
import { SeedRolesUseCase } from "@/modules/auth/application/use-cases/seed-roles.use-case"
import { SeedSuperAdminUseCase } from "@/modules/auth/application/use-cases/seed-super-admin.use-case"
import { UpdateRolUseCase } from "@/modules/auth/application/use-cases/update-rol.use-case"
import { UpdateUsuarioUseCase } from "@/modules/auth/application/use-cases/update-usuario.use-case"
import { BetterAuthAdapter } from "@/modules/auth/infrastructure/adapters/better-auth.adapter"
import { RolAccessCacheAdapter } from "@/modules/auth/infrastructure/adapters/rol-access-cache.adapter"
import { MongooseRolRepository } from "@/modules/auth/infrastructure/mongoose/mongoose-rol.repository"
import { MongooseUserRepository } from "@/modules/auth/infrastructure/mongoose/mongoose-user.repository"

export function authFactory() {
  const authPort = new BetterAuthAdapter()
  const userRepository = new MongooseUserRepository()
  const rolRepository = new MongooseRolRepository()
  const rolCache = new RolAccessCacheAdapter()

  return {
    login: new LoginUseCase(authPort, userRepository),
    logout: new LogoutUseCase(authPort),
    seedSuperAdmin: new SeedSuperAdminUseCase(authPort, userRepository),
    createUsuario: new CreateUsuarioUseCase(
      authPort,
      userRepository,
      rolRepository
    ),
    updateUsuario: new UpdateUsuarioUseCase(
      authPort,
      userRepository,
      rolRepository
    ),
    listUsuarios: new ListUsuariosUseCase(userRepository),
    listRoles: new ListRolesUseCase(rolRepository, userRepository),
    createRol: new CreateRolUseCase(rolRepository),
    updateRol: new UpdateRolUseCase(rolRepository, userRepository, rolCache),
    deleteRol: new DeleteRolUseCase(rolRepository, userRepository, rolCache),
    seedRoles: new SeedRolesUseCase(rolRepository, userRepository),
  }
}
