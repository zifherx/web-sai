import { beforeEach, describe, expect, it, vi } from "vitest"

const limit = vi.fn()
vi.mock(
  "@/shared/infrastructure/rate-limit/rate-limiter",
  async (importOriginal) => ({
    ...(await importOriginal<object>()),
    getLimiter: () => ({ limit }),
  })
)
vi.mock("@/shared/infrastructure/auth/resolve-sesion", () => ({
  resolveSesion: vi.fn(),
}))
vi.mock("@/shared/infrastructure/auth/resolve-user-id", () => ({
  resolveUserId: vi.fn(),
}))
vi.mock("@/shared/infrastructure/connection", () => ({ connectDB: vi.fn() }))
vi.mock("@/shared/infrastructure/auth/role-access", async () => {
  const { findSystemRole } =
    await import("@/shared/domain/authorization/system-roles")
  return {
    resolveRoleAccess: vi.fn(async (key: string) => {
      const def = findSystemRole(key)
      return def ? { ...def } : null
    }),
  }
})

const { resolveSesion } =
  await import("@/shared/infrastructure/auth/resolve-sesion")
const { connectDB } = await import("@/shared/infrastructure/connection")
const { apiHandler } = await import("@/shared/presentation/http/api-handler")
const { TIER_CONFIG } =
  await import("@/shared/infrastructure/rate-limit/rate-limiter")
const { NextRequest } = await import("next/server")

const ok = (_ctx?: { scope: unknown }) =>
  Promise.resolve(Response.json({ ok: true }))
const req = (method = "GET") =>
  new NextRequest("http://localhost/api/test", { method })
const admin = {
  usuarioId: "u-admin",
  nombre: "Admin",
  rol: "admin",
  sedeIds: [],
}
const editor = {
  usuarioId: "u-editor",
  nombre: "Editor",
  rol: "editor",
  sedeIds: [],
}
const personalSede = {
  usuarioId: "u-sede",
  nombre: "Sede",
  rol: "sede",
  sedeIds: ["s1", "s2"],
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.spyOn(console, "warn").mockImplementation(() => {})
  vi.spyOn(console, "error").mockImplementation(() => {})
  limit.mockResolvedValue({
    success: true,
    remaining: 9,
    reset: Date.now() + 60_000,
  })
  vi.mocked(resolveSesion).mockResolvedValue(null)
})

describe("apiHandler", () => {
  it("ruta pública sin sesión → 200 y conecta a la BD", async () => {
    const res = await apiHandler(req(), { access: "public" }, ok)
    expect(res.status).toBe(200)
    expect(connectDB).toHaveBeenCalledOnce()
  })

  it("ruta con permiso y sin sesión → 401 sin tocar la BD ni la acción", async () => {
    const action = vi.fn(ok)
    const res = await apiHandler(
      req(),
      { access: { usuario: ["read"] } },
      action
    )
    expect(res.status).toBe(401)
    expect(action).not.toHaveBeenCalled()
    expect(connectDB).not.toHaveBeenCalled()
  })

  it("rol sin el permiso → 403", async () => {
    vi.mocked(resolveSesion).mockResolvedValue(editor)
    const action = vi.fn(ok)
    const res = await apiHandler(
      req("POST"),
      { access: { usuario: ["create"] } },
      action
    )
    expect(res.status).toBe(403)
    expect(action).not.toHaveBeenCalled()
  })

  it("rol con el permiso → 200 con headers de rate limit", async () => {
    vi.mocked(resolveSesion).mockResolvedValue(admin)
    const res = await apiHandler(req(), { access: { usuario: ["read"] } }, ok)
    expect(res.status).toBe(200)
    expect(res.headers.get("X-RateLimit-Remaining")).toBe("9")
  })

  it("límite excedido → 429 y la acción no se ejecuta", async () => {
    limit.mockResolvedValue({
      success: false,
      remaining: 0,
      reset: Date.now() + 30_000,
    })
    const action = vi.fn(ok)
    const res = await apiHandler(req(), { access: "public" }, action)
    expect(res.status).toBe(429)
    expect(action).not.toHaveBeenCalled()
  })

  it("Upstash caído → fail-open (200)", async () => {
    limit.mockRejectedValue(new Error("ECONNRESET"))
    const res = await apiHandler(req(), { access: "public" }, ok)
    expect(res.status).toBe(200)
  })

  it("Mongo no disponible → 503 con Retry-After", async () => {
    vi.mocked(connectDB).mockRejectedValueOnce(
      Object.assign(new Error("timeout"), {
        name: "MongooseServerSelectionError",
      })
    )
    const res = await apiHandler(req(), { access: "public" }, ok)
    expect(res.status).toBe(503)
    expect(res.headers.get("Retry-After")).toBeTruthy()
  })

  it("db: false no conecta a la BD", async () => {
    await apiHandler(req(), { access: "public", db: false }, ok)
    expect(connectDB).not.toHaveBeenCalled()
  })

  it("los usuarios autenticados usan el tier cms-read en GET", async () => {
    vi.mocked(resolveSesion).mockResolvedValue(admin)
    const res = await apiHandler(req(), { access: "authenticated" }, ok)
    expect(res.headers.get("X-RateLimit-Limit")).toBe(
      String(TIER_CONFIG["cms-read"].limit)
    )
  })

  it("rol inexistente → 403 aunque tenga sesión", async () => {
    vi.mocked(resolveSesion).mockResolvedValue({ ...editor, rol: "borrado" })
    const res = await apiHandler(req(), { access: { marca: ["read"] } }, ok)
    expect(res.status).toBe(403)
  })

  it("rol por sede → el contexto lleva sus sedes", async () => {
    vi.mocked(resolveSesion).mockResolvedValue(personalSede)
    const action = vi.fn(ok)
    await apiHandler(req(), { access: { cita: ["read"] } }, action)
    expect(action.mock.calls[0]?.[0]?.scope).toEqual({ sedeIds: ["s1", "s2"] })
  })

  it("rol global → scope null (ve todas las sedes)", async () => {
    vi.mocked(resolveSesion).mockResolvedValue(admin)
    const action = vi.fn(ok)
    await apiHandler(req(), { access: { cita: ["read"] } }, action)
    expect(action.mock.calls[0]?.[0]?.scope).toBeNull()
  })
})
