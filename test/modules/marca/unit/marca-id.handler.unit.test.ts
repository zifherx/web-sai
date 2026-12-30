import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock(
  "@/shared/infrastructure/rate-limit/rate-limiter",
  async (importOriginal) => ({
    ...(await importOriginal<object>()),
    getLimiter: () => ({
      limit: async () => ({
        success: true,
        remaining: 9,
        reset: Date.now() + 60_000,
      }),
    }),
  })
)
vi.mock("@/shared/infrastructure/auth/resolve-sesion", () => ({
  resolveSesion: vi.fn(async () => ({
    usuarioId: "u1",
    nombre: "Admin",
    rol: "admin",
  })),
}))
vi.mock("@/shared/infrastructure/auth/resolve-user-id", () => ({
  resolveUserId: vi.fn(),
}))
vi.mock("@/shared/infrastructure/connection", () => ({ connectDB: vi.fn() }))

const execute = vi.fn()
vi.mock("@/modules/marca/infrastructure/marca.factory", () => ({
  marcaFactory: () => ({ getById: { execute } }),
}))

const { getMarcaByIdHandler } =
  await import("@/modules/marca/presentation/marca.controller")
const { NextRequest } = await import("next/server")

const call = (id: string) =>
  getMarcaByIdHandler(new NextRequest(`http://localhost/api/marca/${id}`), {
    params: Promise.resolve({ id }),
  })

beforeEach(() => execute.mockReset())

describe("T3 · params [id] a través del handler real", () => {
  it.each(["abc", "zzzzzzzzzzzzzzzzzzzzzzzz", "65f1a2b3c4d5e6f7a8b9c0d"])(
    "id inválido %s → 422 sin llegar al caso de uso",
    async (id) => {
      const res = await call(id)
      expect(res.status).toBe(422)
      expect(execute).not.toHaveBeenCalled()
    }
  )

  it("id válido → llega al caso de uso", async () => {
    execute.mockResolvedValue({ id: "65f1a2b3c4d5e6f7a8b9c0d1", name: "Geely" })
    const res = await call("65f1a2b3c4d5e6f7a8b9c0d1")
    expect(res.status).toBe(200)
    expect(execute).toHaveBeenCalledWith("65f1a2b3c4d5e6f7a8b9c0d1")
  })
})
