/* eslint-disable no-console -- adaptador de desarrollo: imprimir el correo en consola es su función */
import { type IEmailPort } from "@/modules/email/domain/email.repository"
import {
  type SendCitaEmailParams,
  type SendEmailResult,
  type SendLeadCorporativoEmailParams,
  type SendReclamoEmailParams,
} from "@/modules/email/domain/email.types"

export class FakeEmailAdapter implements IEmailPort {
  async sendCita(params: SendCitaEmailParams): Promise<SendEmailResult> {
    console.log("🧪 [FakeEmailAdapter.sendCita]", {
      to_esperado: params.areaEmail,
      bcc_esperado: params.clienteEmail,
      numeroDocumento: params.numeroDocumento,
      clienteNombre: params.clienteNombre,
    })
    return { success: true, id: "fake-id-test" }
  }

  async sendLeadCorporativo(
    _params: SendLeadCorporativoEmailParams
  ): Promise<SendEmailResult> {
    return { success: true, id: "fake-id-test" }
  }

  async sendReclamo(_params: SendReclamoEmailParams): Promise<SendEmailResult> {
    return { success: true, id: "fake-id-test" }
  }
}
