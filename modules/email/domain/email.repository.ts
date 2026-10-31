import {
  type SendCitaEmailParams,
  type SendEmailResult,
  type SendLeadCorporativoEmailParams,
  type SendReclamoEmailParams,
} from "@/modules/email/domain/email.types"

export interface IEmailPort {
  sendCita(params: SendCitaEmailParams): Promise<SendEmailResult>
  sendLeadCorporativo(
    params: SendLeadCorporativoEmailParams
  ): Promise<SendEmailResult>
  sendReclamo(params: SendReclamoEmailParams): Promise<SendEmailResult>
}
