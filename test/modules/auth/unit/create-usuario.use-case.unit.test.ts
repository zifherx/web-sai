import { type IAuthPort } from "@/modules/auth/application/ports/auth.port"
import { type IUserRepository } from "@/modules/auth/application/ports/user-repository.port"
import { CreateUsuarioUseCase } from "@/modules/auth/application/use-cases/create-usuario.use-case"
import { UsuarioYaExisteError } from "@/modules/auth/domain/auth-errors"
import { Usuario } from "@/modules/auth/domain/usuario.entity"
import { beforeEach, describe, expect, it, vi } from "vitest"

const SEDE_ID = "65a1b2c3d4e5f6a7b8c9d0e1"

function makeRepo(): IUserRepository {
  return {
    findById: vi.fn(
      async (id: string) =>
        new Usuario(id, "a@sai.pe", "Ana", "sede", SEDE_ID)
    ),
    findByEmail: vi.fn(async () => null),
    findAll: vi.fn(async () => []),
    existeAlgunUsuario: vi.fn(async () => true),
    asignarAcceso: vi.fn(async () => undefined),
  }
}

function makeAuth(): IAuthPort {
  return {
    signIn: vi.fn(),
    signUp: vi.fn(async () => ({ usuarioId: "u1", token: null })),
    signOut: vi.fn(),
    getSesion: vi.fn(),
  }
}

describe("CreateUsuarioUseCase", () => {
  let repo: IUserRepository
  let authPort: IAuthPort

  beforeEach(() => {
    repo = makeRepo()
    authPort = makeAuth()
  })

  it("crea la cuenta sin sedeId y asigna rol + sede por el repositorio", async () => {
    const useCase = new CreateUsuarioUseCase(authPort, repo)
    const { usuario } = await useCase.execute({
      email: "a@sai.pe",
      password: "clave-segura",
      nombre: "Ana",
      rol: "sede",
      sedeId: SEDE_ID,
    })

    expect(authPort.signUp).toHaveBeenCalledWith({
      email: "a@sai.pe",
      password: "clave-segura",
      name: "Ana",
    })
    expect(repo.asignarAcceso).toHaveBeenCalledWith("u1", {
      rol: "sede",
      sedeId: SEDE_ID,
    })
    expect(usuario).toMatchObject({ id: "u1", rol: "sede", sedeId: SEDE_ID })
  })

  it("falla si el correo ya existe, sin crear la cuenta", async () => {
    vi.mocked(repo.findByEmail).mockResolvedValueOnce(
      new Usuario("u0", "a@sai.pe", "Ana", "editor", null)
    )
    const useCase = new CreateUsuarioUseCase(authPort, repo)

    await expect(
      useCase.execute({
        email: "a@sai.pe",
        password: "clave-segura",
        nombre: "Ana",
        rol: "editor",
        sedeId: null,
      })
    ).rejects.toBeInstanceOf(UsuarioYaExisteError)
    expect(authPort.signUp).not.toHaveBeenCalled()
  })
})
