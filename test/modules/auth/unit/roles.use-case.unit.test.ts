import { CreateRolUseCase } from "@/modules/auth/application/use-cases/create-rol.use-case"
import { DeleteRolUseCase } from "@/modules/auth/application/use-cases/delete-rol.use-case"
import { ListRolesUseCase } from "@/modules/auth/application/use-cases/list-roles.use-case"
import { SeedRolesUseCase } from "@/modules/auth/application/use-cases/seed-roles.use-case"
import { UpdateRolUseCase } from "@/modules/auth/application/use-cases/update-rol.use-case"
import { UpdateUsuarioUseCase } from "@/modules/auth/application/use-cases/update-usuario.use-case"
import {
  AutoModificacionError,
  RolDeSistemaError,
  RolEnUsoError,
  RolNoEditableError,
  RolVersionConflictError,
  RolYaExisteError,
  SedeRequeridaError,
  UltimoAdminError,
} from "@/modules/auth/domain/auth.errors"
import { createAuthFakes } from "@/test/modules/auth/unit/auth-fakes"
import { describe, expect, it } from "vitest"

const SEDE = "65a1b2c3d4e5f6a7b8c9d0e1"
const nuevoRol = {
  key: "marketing",
  name: "Marketing",
  description: "Portadas y promociones",
  sedeScoped: false,
  permissions: { portada: ["read", "update"] as const },
}

function setup() {
  const f = createAuthFakes()
  return {
    ...f,
    list: new ListRolesUseCase(f.rolRepository, f.userRepository),
    create: new CreateRolUseCase(f.rolRepository),
    update: new UpdateRolUseCase(f.rolRepository, f.userRepository, f.cache),
    remove: new DeleteRolUseCase(f.rolRepository, f.userRepository, f.cache),
    seed: new SeedRolesUseCase(f.rolRepository, f.userRepository),
    updateUsuario: new UpdateUsuarioUseCase(
      f.authPort,
      f.userRepository,
      f.rolRepository
    ),
  }
}

describe("Roles dinámicos", () => {
  it("lista los roles con su número de usuarios", async () => {
    const { list, addUsuario } = setup()
    addUsuario("a", "admin")
    addUsuario("b", "sede", [SEDE])
    addUsuario("c", "sede", [SEDE])
    const roles = await list.execute()
    expect(roles.find((r) => r.key === "sede")?.usuarios).toBe(2)
    expect(roles.find((r) => r.key === "admin")).toMatchObject({
      editable: false,
      deletable: false,
    })
  })

  it("crea un rol nuevo; no permite repetir clave ni usar la de un rol de sistema", async () => {
    const { create } = setup()
    const rol = await create.execute(nuevoRol, "admin-id")
    expect(rol).toMatchObject({
      key: "marketing",
      system: false,
      deletable: true,
    })
    await expect(create.execute(nuevoRol, "admin-id")).rejects.toBeInstanceOf(
      RolYaExisteError
    )
    await expect(
      create.execute({ ...nuevoRol, key: "editor" }, "admin-id")
    ).rejects.toBeInstanceOf(RolYaExisteError)
  })

  it("edita permisos con lockVersion e invalida la caché", async () => {
    const { update, cache } = setup()
    const rol = await update.execute(
      "editor",
      { ...nuevoRol, name: "Editor", lockVersion: 0 },
      "admin-id"
    )
    expect(rol.permissions).toEqual({ portada: ["read", "update"] })
    expect(rol.lockVersion).toBe(1)
    expect(cache.invalidate).toHaveBeenCalledWith("editor")
  })

  it("versión desactualizada → 409", async () => {
    const { update } = setup()
    await update.execute("editor", { ...nuevoRol, lockVersion: 0 }, "x")
    await expect(
      update.execute("editor", { ...nuevoRol, lockVersion: 0 }, "x")
    ).rejects.toBeInstanceOf(RolVersionConflictError)
  })

  it("admin no se edita", async () => {
    const { update } = setup()
    await expect(
      update.execute("admin", { ...nuevoRol, lockVersion: 0 }, "x")
    ).rejects.toBeInstanceOf(RolNoEditableError)
  })

  it("no elimina roles de sistema ni roles con usuarios", async () => {
    const { create, remove, addUsuario } = setup()
    await expect(remove.execute("sede")).rejects.toBeInstanceOf(
      RolDeSistemaError
    )
    await create.execute(nuevoRol, "x")
    addUsuario("m1", "marketing")
    await expect(remove.execute("marketing")).rejects.toBeInstanceOf(
      RolEnUsoError
    )
  })

  it("elimina un rol propio sin usuarios", async () => {
    const { create, remove, roles, cache } = setup()
    await create.execute(nuevoRol, "x")
    await remove.execute("marketing")
    expect(roles.has("marketing")).toBe(false)
    expect(cache.invalidate).toHaveBeenCalledWith("marketing")
  })

  it("seed: no pisa roles existentes y migra sedeId → sedeIds", async () => {
    const { seed, userRepository } = setup()
    const result = await seed.execute()
    expect(result.creados).toEqual([])
    expect(result.existentes).toEqual([
      "admin",
      "editor",
      "editorLegal",
      "sede",
    ])
    expect(userRepository.migrarSedeIdASedeIds).toHaveBeenCalledOnce()
  })
})

describe("UpdateUsuarioUseCase (O13 · U2)", () => {
  it("cambia rol y sedes, y revoca sus sesiones", async () => {
    const { updateUsuario, addUsuario, authPort } = setup()
    addUsuario("admin-id", "admin")
    addUsuario("u1", "editor")
    const usuario = await updateUsuario.execute(
      "u1",
      { rol: "sede", sedeIds: [SEDE] },
      "admin-id"
    )
    expect(usuario).toMatchObject({ rol: "sede", sedeIds: [SEDE] })
    expect(authPort.revocarSesiones).toHaveBeenCalledWith("u1")
  })

  it("solo cambiar el nombre no revoca sesiones", async () => {
    const { updateUsuario, addUsuario, authPort } = setup()
    addUsuario("u1", "editor")
    const usuario = await updateUsuario.execute(
      "u1",
      { nombre: "Nuevo nombre", rol: "editor", sedeIds: [] },
      "admin-id"
    )
    expect(usuario.nombre).toBe("Nuevo nombre")
    expect(authPort.revocarSesiones).not.toHaveBeenCalled()
  })

  it("nadie cambia su propio rol", async () => {
    const { updateUsuario, addUsuario } = setup()
    addUsuario("admin-id", "admin")
    addUsuario("admin-2", "admin")
    await expect(
      updateUsuario.execute(
        "admin-id",
        { rol: "editor", sedeIds: [] },
        "admin-id"
      )
    ).rejects.toBeInstanceOf(AutoModificacionError)
  })

  it("no deja el sistema sin administradores", async () => {
    const { updateUsuario, addUsuario } = setup()
    addUsuario("admin-id", "admin")
    addUsuario("otro", "editor")
    await expect(
      updateUsuario.execute("admin-id", { rol: "editor", sedeIds: [] }, "otro")
    ).rejects.toBeInstanceOf(UltimoAdminError)
  })

  it("rol por sede sin sedes → 422", async () => {
    const { updateUsuario, addUsuario } = setup()
    addUsuario("u1", "editor")
    await expect(
      updateUsuario.execute("u1", { rol: "sede", sedeIds: [] }, "admin-id")
    ).rejects.toBeInstanceOf(SedeRequeridaError)
  })
})
