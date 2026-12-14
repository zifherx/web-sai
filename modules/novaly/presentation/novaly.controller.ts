import { NovalyPayloadSchema } from "@/modules/novaly/application/dto/novaly.dto"
import { novalyFactory } from "@/modules/novaly/infrastructure/novaly-factory"
import { connectDB } from "@/shared/infrastructure/connection"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { type NextRequest } from "next/server"

export function enviarLeadNovalyHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: "public", tier: "public-write", db: false },
    async () => {
      await connectDB().catch((err: unknown) =>
        console.warn("[novaly] bitácora sin conexión a Mongo:", err)
      )
      const body = NovalyPayloadSchema.parse(await req.json())
      const data = await novalyFactory().enviarLead.execute(body)
      return ResponseFactory.success(data, "Lead enviado correctamente")
    }
  )
}
