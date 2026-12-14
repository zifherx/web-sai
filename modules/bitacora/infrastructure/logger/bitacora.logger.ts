import {
  type IBitacoraLogPort,
  type IBitacoraRepository,
} from "@/modules/bitacora/domain/bitacora.repository"

export class BitacoraLogger implements IBitacoraLogPort {
  private readonly novalyUrl: string

  constructor(private readonly repository: IBitacoraRepository) {
    this.novalyUrl =
      process.env.NEW_ENDPOINT_NOVALY ?? process.env.ENDPOINT_NOVALY ?? "N/A"
  }

  async logSuccess(
    responseBody: string,
    status: number,
    statusText: string,
    method: string,
    url: string,
    requestPayload: unknown,
    authorization = ""
  ): Promise<void> {
    await this.repository
      .create({
        request: {
          body: JSON.stringify(requestPayload),
          authorization,
          accept: "application/json",
        },
        response: {
          body: responseBody,
          code: status,
          statusText,
        },
        method: method.toUpperCase(),
        url: url || this.novalyUrl,
      })
      .catch((err) => console.error("[BitacoraLogger] logSuccess error:", err))
  }

  async logError(
    status: number,
    statusText: string,
    errorBody: string,
    method: string,
    url: string,
    requestPayload: unknown,
    authorization = ""
  ): Promise<void> {
    await this.repository
      .create({
        request: {
          body: JSON.stringify(requestPayload),
          authorization,
          accept: "application/json",
        },
        response: {
          body: errorBody,
          code: status,
          statusText,
        },
        method: method.toUpperCase(),
        url: url || this.novalyUrl,
      })
      .catch((err) => console.error("[BitacoraLogger] logError error:", err))
  }

  async logValidationError(
    requestData: unknown,
    errorResponse: unknown,
    url: string
  ): Promise<void> {
    await this.repository
      .create({
        request: {
          body: JSON.stringify(requestData),
          authorization: "",
          accept: "application/json",
        },
        response: {
          body: JSON.stringify(errorResponse),
          code: 400,
          statusText: "Bad Request - Validation Error",
        },
        method: "POST",
        url: url || this.novalyUrl,
      })
      .catch((err) =>
        console.error("[BitacoraLogger] logValidationError error:", err)
      )
  }

  async logGenericError(
    requestData: unknown,
    errorResponse: unknown,
    errorMessage: string,
    url: string
  ): Promise<void> {
    await this.repository
      .create({
        request: {
          body: JSON.stringify(requestData),
          authorization: "",
          accept: "application/json",
        },
        response: {
          body: JSON.stringify({
            ...(errorResponse as object),
            originalError: errorMessage,
          }),
          code: 500,
          statusText: "Internal Server Error",
        },
        method: "POST",
        url: url || this.novalyUrl,
      })
      .catch((err) =>
        console.error("[BitacoraLogger] logGenericError error:", err)
      )
  }
}
