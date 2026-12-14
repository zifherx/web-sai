import { type auth as AuthInstance } from "@/shared/infrastructure/auth/better-auth.config"
import { beforeAll, describe, expect, it, vi } from "vitest"

describe("registro público de better-auth", () => {
  let auth: typeof AuthInstance

  beforeAll(async () => {
    vi.stubEnv("DATABASE_URL", "mongodb://127.0.0.1:1/test")
    vi.stubEnv("BETTER_AUTH_SECRET", "x".repeat(32))
    vi.stubEnv("BETTER_AUTH_URL", "http://localhost:3000")
    ;({ auth } =
      await import("@/shared/infrastructure/auth/better-auth.config"))
  })

  it("responde 403 a POST /api/auth/sign-up/email", async () => {
    const res = await auth.handler(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: "http://localhost:3000",
        },
        body: JSON.stringify({
          email: "intruso@example.com",
          password: "clave-segura",
          name: "Intruso",
          sedeId: "65a1b2c3d4e5f6a7b8c9d0e1",
        }),
      })
    )

    expect(res.status).toBe(403)
  })
})
