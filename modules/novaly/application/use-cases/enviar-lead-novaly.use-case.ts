import { type IBitacoraLogPort } from "@/modules/bitacora/domain/bitacora.repository"
import {
  type NovalyRequestDTO,
  type NovalyResponseDTO,
} from "@/modules/novaly/application/dto/novaly.dto"
import { NovalyMapper } from "@/modules/novaly/application/novaly.mapper"
import { type INovalyClient } from "@/modules/novaly/domain/novaly.repository"

export class EnviarLeadNovalyUseCase {
  constructor(
    private readonly novalyClient: INovalyClient,
    private readonly bitacoraLogger: IBitacoraLogPort
  ) {}

  async execute(dto: NovalyRequestDTO): Promise<NovalyResponseDTO> {
    const payload = NovalyMapper.toPayload(dto)

    const result = await this.novalyClient.enviarLead(payload)

    this.bitacoraLogger
      .logSuccess(
        JSON.stringify(result.raw ?? result),
        200,
        "OK",
        "POST",
        "",
        payload
      )
      .catch((err) => console.error("[EnviarLeadNovaly] bitacora error:", err))

    return {
      success: result.success,
      message: result.message,
    }
  }
}
