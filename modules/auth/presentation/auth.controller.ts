import { loginSchema } from "@/modules/auth/application/dto/login.dto"
import { SeedNoAutorizadoError } from "@/modules/auth/domain/auth.errors"
import { authFactory } from "@/modules/auth/infrastructure/auth.factory"
import { isValidSeedSecret } from "@/shared/infrastructure/auth/seed-secret"
import { connectDB } from "@/shared/infrastructure/connection"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { type NextRequest } from "next/server"

export function loginHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: "public", tier: "public-write" },
    async () => {
      const body = loginSchema.parse(await req.json())
      const data = await authFactory().login.execute(body)
      return ResponseFactory.success(data, "Sesión iniciada")
    }
  )
}

export function logoutHandler(req: NextRequest) {
  return apiHandler(req, { access: "public" }, async () => {
    await authFactory().logout.execute(req.headers)
    return ResponseFactory.success(null, "Sesión cerrada")
  })
}

export function seedHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: "public", tier: "public-write", db: false },
    async () => {
      if (!isValidSeedSecret(req.headers.get("x-seed-secret"))) {
        throw new SeedNoAutorizadoError()
      }

      await connectDB()
      const data = await authFactory().seedSuperAdmin.execute({
        email: process.env.SEED_SUPERADMIN_EMAIL!,
        password: process.env.SEED_SUPERADMIN_PASSWORD!,
        nombre: process.env.SEED_SUPERADMIN_NAME!,
      })

      return ResponseFactory.created(data, "Super admin creado")
    }
  )
}
