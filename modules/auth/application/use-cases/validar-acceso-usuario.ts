import {
  RolNoEncontradoError,
  SedeRequeridaError,
} from "@/modules/auth/domain/auth.errors"
import { type RolEntity } from "@/modules/auth/domain/rol.entity"
import { type IRolRepository } from "@/modules/auth/domain/rol.repository"
import { type AccesoUsuario } from "@/modules/auth/domain/usuario.repository"

export async function validarAccesoUsuario(
  roles: IRolRepository,
  rolKey: string,
  sedeIds: readonly string[]
): Promise<{ rol: RolEntity; acceso: AccesoUsuario }> {
  const rol = await roles.findByKey(rolKey)
  if (!rol) throw new RolNoEncontradoError(rolKey)
  if (rol.sedeScoped && sedeIds.length === 0) throw new SedeRequeridaError()
  return {
    rol,
    acceso: { rol: rol.key, sedeIds: rol.sedeScoped ? [...sedeIds] : [] },
  }
}
