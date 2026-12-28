import { DomainError } from "@/shared/domain/domain.error"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { afterEach, describe, expect, it, vi } from "vitest"
import { z } from "zod"

afterEach(() => vi.restoreAllMocks())

class NotFoundTestError extends DomainError {
  constructor() {
    super("No existe", 404)
  }
}

describe("ResponseFactory.error", () => {
  it("DomainError → su statusCode", async () => {
    const res = ResponseFactory.error(new NotFoundTestError())
    expect(res.status).toBe(404)
    expect((await res.json()).message).toBe("No existe")
  })

  it("ZodError → 422 con issues por campo", async () => {
    const parsed = z.object({ id: z.string().min(24) }).safeParse({ id: "x" })
    const res = ResponseFactory.error(parsed.error)
    expect(res.status).toBe(422)
    expect((await res.json()).issues).toHaveProperty("id")
  })

  it("CastError de Mongoose → 422 (antes 500)", async () => {
    const castError = Object.assign(new Error("Cast to ObjectId failed"), {
      name: "CastError",
      path: "_id",
    })
    const res = ResponseFactory.error(castError)
    expect(res.status).toBe(422)
    const body = await res.json()
    expect(body.error).toBe("ValidationError")
    expect(body.issues).toHaveProperty("_id")
  })

  it("Mongo no disponible → 503 con Retry-After", () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    const err = Object.assign(new Error("timeout"), {
      name: "MongooseServerSelectionError",
    })
    const res = ResponseFactory.error(err)
    expect(res.status).toBe(503)
    expect(res.headers.get("Retry-After")).toBe("30")
  })

  it("error desconocido → 500 sin filtrar el mensaje fuera de development", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    vi.stubEnv("NODE_ENV", "production")
    const res = ResponseFactory.error(new Error("secreto interno"))
    expect(res.status).toBe(500)
    expect((await res.json()).message).toBe("Error interno del servidor")
    vi.unstubAllEnvs()
  })
})
