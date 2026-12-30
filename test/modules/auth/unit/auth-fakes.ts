import { type IAuthPort } from "@/modules/auth/application/ports/auth.port"
import { RolEntity } from "@/modules/auth/domain/rol.entity"
import {
  type IRolAccessCache,
  type IRolRepository,
} from "@/modules/auth/domain/rol.repository"
import { Usuario } from "@/modules/auth/domain/usuario.entity"
import { type IUserRepository } from "@/modules/auth/domain/usuario.repository"
import { SYSTEM_ROLES } from "@/shared/domain/authorization/system-roles"
import { vi } from "vitest"

/** Repositorios en memoria para los tests de casos de uso de auth. */
export function createAuthFakes() {
  const usuarios = new Map<string, Usuario>()
  const roles = new Map<string, RolEntity>(
    SYSTEM_ROLES.map((d) => [
      d.key,
      new RolEntity(
        d.key,
        d.name,
        d.description,
        d.permissions,
        true,
        d.sedeScoped,
        0,
        "",
        null
      ),
    ])
  )

  const userRepository: IUserRepository = {
    findById: vi.fn(async (id) => usuarios.get(id) ?? null),
    findByEmail: vi.fn(
      async (email) =>
        [...usuarios.values()].find((u) => u.email === email) ?? null
    ),
    findAll: vi.fn(async () => [...usuarios.values()]),
    existeAlgunUsuario: vi.fn(async () => usuarios.size > 0),
    asignarAcceso: vi.fn(async (id, { rol, sedeIds }) => {
      const u = usuarios.get(id)
      if (u)
        usuarios.set(id, new Usuario(u.id, u.email, u.nombre, rol, sedeIds))
    }),
    actualizarNombre: vi.fn(async (id, nombre) => {
      const u = usuarios.get(id)
      if (u)
        usuarios.set(id, new Usuario(u.id, u.email, nombre, u.rol, u.sedeIds))
    }),
    countByRol: vi.fn(
      async (rol) => [...usuarios.values()].filter((u) => u.rol === rol).length
    ),
    countByRoles: vi.fn(async () => {
      const conteo: Record<string, number> = {}
      for (const u of usuarios.values())
        conteo[u.rol] = (conteo[u.rol] ?? 0) + 1
      return conteo
    }),
    migrarSedeIdASedeIds: vi.fn(async () => 0),
  }

  const rolRepository: IRolRepository = {
    findAll: vi.fn(async () => [...roles.values()]),
    findByKey: vi.fn(async (key) => roles.get(key) ?? null),
    findPersistedByKey: vi.fn(async (key) => roles.get(key) ?? null),
    create: vi.fn(async (data) => {
      const rol = new RolEntity(
        data.key,
        data.name,
        data.description,
        data.permissions,
        data.system,
        data.sedeScoped,
        0,
        data.createdBy,
        new Date()
      )
      roles.set(rol.key, rol)
      return rol
    }),
    update: vi.fn(async (key, lockVersion, data) => {
      const actual = roles.get(key)
      if (!actual || actual.lockVersion !== lockVersion) return null
      const rol = new RolEntity(
        key,
        data.name,
        data.description,
        data.permissions,
        actual.system,
        data.sedeScoped,
        lockVersion + 1,
        data.updatedBy,
        new Date()
      )
      roles.set(key, rol)
      return rol
    }),
    delete: vi.fn(async (key) => {
      roles.delete(key)
    }),
  }

  const authPort: IAuthPort = {
    signIn: vi.fn(),
    signUp: vi.fn(async ({ email, name }) => {
      const id = `u${usuarios.size + 1}`
      usuarios.set(id, new Usuario(id, email, name, "sede", []))
      return { usuarioId: id, token: null }
    }),
    signOut: vi.fn(),
    getSesion: vi.fn(),
    revocarSesiones: vi.fn(async () => {}),
  }

  const cache: IRolAccessCache = { invalidate: vi.fn() }

  function addUsuario(id: string, rol: string, sedeIds: string[] = []) {
    usuarios.set(id, new Usuario(id, `${id}@sai.pe`, id, rol, sedeIds))
  }

  return {
    usuarios,
    roles,
    userRepository,
    rolRepository,
    authPort,
    cache,
    addUsuario,
  }
}
