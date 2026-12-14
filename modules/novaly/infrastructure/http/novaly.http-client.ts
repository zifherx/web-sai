import { NovalyApiError } from "@/modules/novaly/domain/novaly.errors"
import { type INovalyClient } from "@/modules/novaly/domain/novaly.repository"
import type {
  NovalyLeadResult,
  NovalyPayload,
} from "@/modules/novaly/domain/novaly.types"
import axios, { AxiosError } from "axios"

export class NovalyHttpClient implements INovalyClient {
  private readonly apiUrl: string

  constructor() {
    this.apiUrl =
      process.env.NEW_ENDPOINT_NOVALY ?? process.env.ENDPOINT_NOVALY ?? ""
    if (!this.apiUrl) {
      throw new Error(
        "Variable de entorno requerida: NEW_ENDPOINT_NOVALY o ENDPOINT_NOVALY"
      )
    }
  }

  async enviarLead(payload: NovalyPayload): Promise<NovalyLeadResult> {
    try {
      const response = await axios.post(this.apiUrl, payload, {
        headers: { "Content-Type": "application/json" },
      })

      return {
        success: response.data?.success ?? true,
        message: response.data?.message ?? "Lead enviado correctamente",
        raw: response.data,
      }
    } catch (err) {
      if (err instanceof AxiosError) {
        const novalyError = err.response?.data as
          | { success?: boolean; error?: string; camposFaltantes?: string[] }
          | undefined

        throw new NovalyApiError(
          novalyError?.error ?? "Error al procesar lead en Novaly",
          err.response?.status ?? 500,
          novalyError?.camposFaltantes
        )
      }

      // Error de red u otro error inesperado
      const message = err instanceof Error ? err.message : "Error desconocido"
      throw new NovalyApiError(message, 500)
    }
  }
}
