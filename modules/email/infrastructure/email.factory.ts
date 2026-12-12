import { SendLeadCorporativoEmailUseCase } from "@/modules/email/application/use-cases/send-lead-corporativo-email.use-case"
import { SendReclamoEmailUseCase } from "@/modules/email/application/use-cases/send-reclamo-email.use-case"
import { ResendEmailAdapter } from "@/modules/email/infrastructure/adapters/resend-email.adapter"
import { MongooseSystemEmailRepository } from "@/modules/system-email/infrastructure/mongoose/mongoose-system-email.repository"
import { SystemEmailModel } from "@/modules/system-email/infrastructure/mongoose/system-email.schema"

export function emailFactory() {
  const emailAdapter = new ResendEmailAdapter()
  const systemEmailRepository = new MongooseSystemEmailRepository(
    SystemEmailModel
  )

  return {
    sendLeadCorporativo: new SendLeadCorporativoEmailUseCase(
      emailAdapter,
      systemEmailRepository
    ),
    sendReclamo: new SendReclamoEmailUseCase(
      emailAdapter,
      systemEmailRepository
    ),
  }
}
