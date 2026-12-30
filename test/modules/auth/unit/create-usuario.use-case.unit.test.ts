import { CreateUsuarioUseCase } from "@/modules/auth/application/use-cases/create-usuario.use-case"
import {
  RolNoEncontradoError,
  SedeRequeridaError,
  UsuarioYaExisteError,
} from "@/modules/auth/domain/auth.errors"
import { createAuthFakes } from "@/test/modules/auth/unit/auth-fakes"
import { describe, expect, it } from "vitest"

const SEDE = "65a1b2c3d4e5f6a7b8c9d0e1"
const input = {
  email: "nuevo@sai.pe",
  password: "clave-segura",
  nombre: "Nuevo",
}

function setup() {
  const f = createAuthFakes()
  return {
    ...f,
    useCase: new CreateUsuarioUseCase(
      f.authPort,
      f.userRepository,
      f.rolRepository
    ),
  }
}

describe("CreateUsuarioUseCase", () => {
  it("crea un usuario por sede con varias sedes", async () => {
    const { useCase } = setup()
    const { usuario } = await useCase.execute({
      ...input,
      rol: "sede",
      sedeIds: [SEDE, "65a1b2c3d4e5f6a7b8c9d0e2"],
    })
    expect(usuario.rol).toBe("sede")
    expect(usuario.sedeIds).toHaveLength(2)
  })

  it("un rol global descarta las sedes enviadas", async () => {
    const { useCase } = setup()
    const { usuario } = await useCase.execute({
      ...input,
      rol: "editor",
      sedeIds: [SEDE],
    })
    expect(usuario.sedeIds).toEqual([])
  })

  it("rol por sede sin sedes → 422 antes de crear la cuenta", async () => {
    const { useCase, authPort } = setup()
    await expect(
      useCase.execute({ ...input, rol: "sede", sedeIds: [] })
    ).rejects.toBeInstanceOf(SedeRequeridaError)
    expect(authPort.signUp).not.toHaveBeenCalled()
  })

  it("rol inexistente → 404", async () => {
    const { useCase } = setup()
    await expect(
      useCase.execute({ ...input, rol: "fantasma", sedeIds: [] })
    ).rejects.toBeInstanceOf(RolNoEncontradoError)
  })

  it("acepta roles creados desde el CMS", async () => {
    const { useCase, rolRepository } = setup()
    await rolRepository.create({
      key: "jefe-taller",
      name: "Jefe de taller",
      description: "",
      permissions: { cita: ["read"] },
      system: false,
      sedeScoped: true,
      createdBy: "admin",
    })
    const { usuario } = await useCase.execute({
      ...input,
      rol: "jefe-taller",
      sedeIds: [SEDE],
    })
    expect(usuario.rol).toBe("jefe-taller")
  })

  it("correo repetido → 409", async () => {
    const { useCase, addUsuario } = setup()
    addUsuario("u-existente", "editor")
    await expect(
      useCase.execute({
        ...input,
        email: "u-existente@sai.pe",
        rol: "editor",
        sedeIds: [],
      })
    ).rejects.toBeInstanceOf(UsuarioYaExisteError)
  })
})
