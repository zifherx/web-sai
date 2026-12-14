import { createBitacoraLogger } from "@/modules/bitacora/infrastructure/bitacora.factory"
import { EnviarLeadNovalyUseCase } from "@/modules/novaly/application/use-cases/enviar-lead-novaly.use-case"
import { NovalyHttpClient } from "@/modules/novaly/infrastructure/http/novaly.http-client"

export function novalyFactory() {
  return {
    enviarLead: new EnviarLeadNovalyUseCase(
      new NovalyHttpClient(),
      createBitacoraLogger()
    ),
  }
}
