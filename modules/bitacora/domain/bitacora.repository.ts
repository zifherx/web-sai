import {
  type BitacoraEntity,
  type IBitacoraRequest,
  type IBitacoraResponse,
} from "@/modules/bitacora/domain/bitacora.entity"

export interface ICreateBitacoraData {
  request: IBitacoraRequest
  response: IBitacoraResponse
  method: string
  url: string
}

export interface BitacoraFilters {
  from?: string
  to?: string
  responseCode?: number
}

export interface IBitacoraRepository {
  findAll(filters?: BitacoraFilters): Promise<BitacoraEntity[]>
  create(data: ICreateBitacoraData): Promise<BitacoraEntity>
}

export interface IBitacoraLogPort {
  logSuccess(
    responseBody: string,
    status: number,
    statusText: string,
    method: string,
    url: string,
    requestPayload: unknown,
    authorization?: string
  ): Promise<void>
  logError(
    status: number,
    statusText: string,
    errorBody: string,
    method: string,
    url: string,
    requestPayload: unknown,
    authorization?: string
  ): Promise<void>
  logValidationError(
    requestData: unknown,
    errorResponse: unknown,
    url: string
  ): Promise<void>
  logGenericError(
    requestData: unknown,
    errorResponse: unknown,
    errorMessage: string,
    url: string
  ): Promise<void>
}
