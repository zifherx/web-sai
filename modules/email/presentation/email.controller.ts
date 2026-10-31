import {
  SendLeadCorporativoEmailSchema,
  SendReclamoEmailSchema,
} from "@/modules/email/application/dto/email.dto"
import { emailFactory } from "@/modules/email/infrastructure/email.factory"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { type NextRequest } from "next/server"

/**
 * POST /api/send-email/corporativo
 *
 * Notifica al área "Corporativo". 422 si el área no está configurada.
 */
export function sendLeadCorporativoEmailHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: "public", tier: "public-write" },
    async () => {
      const body = SendLeadCorporativoEmailSchema.parse(await req.json())
      const data = await emailFactory().sendLeadCorporativo.execute(body)
      return ResponseFactory.success(data, "Email corporativo enviado")
    }
  )
}

/**
 * POST /api/send-email/reclamo
 *
 * Email de reclamo con PDF adjunto (base64) al área "Reclamos".
 */
export function sendReclamoEmailHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: "public", tier: "public-write" },
    async () => {
      const body = SendReclamoEmailSchema.parse(await req.json())
      const data = await emailFactory().sendReclamo.execute(body)
      return ResponseFactory.success(data, "Email de reclamo enviado")
    }
  )
}
