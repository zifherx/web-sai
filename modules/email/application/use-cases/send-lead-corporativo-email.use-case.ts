import {
  type EmailResponseDTO,
  type SendLeadCorporativoEmailDTO,
} from "@/modules/email/application/dto/email.dto"
import {
  EmailAreaNotConfiguredError,
  EmailSendError,
} from "@/modules/email/domain/email.errors"
import { type IEmailPort } from "@/modules/email/domain/email.repository"
import { type ISystemEmailRepository } from "@/modules/system-email/domain/system-email.repository"

export class SendLeadCorporativoEmailUseCase {
  constructor(
    private readonly emailPort: IEmailPort,
    private readonly systemEmailRepository: ISystemEmailRepository
  ) {}

  async execute(dto: SendLeadCorporativoEmailDTO): Promise<EmailResponseDTO> {
    const systemEmail =
      await this.systemEmailRepository.findByArea("Corporativo")
    if (!systemEmail) throw new EmailAreaNotConfiguredError("Corporativo")

    const result = await this.emailPort.sendLeadCorporativo({
      areaEmail: systemEmail.email,
      razonSocial: dto.razonSocial,
      ruc: dto.ruc,
    })

    if (!result.success)
      throw new EmailSendError(result.error ?? "Error desconocido")

    return { id: result.id }
  }
}
