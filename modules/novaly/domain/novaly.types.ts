export interface NovalyRequest {
  nombreCompleto: string
  correoElectronico: string
  numeroCelular: string
  tipoDocumento?: string
  numeroDocumento?: string
  marcaVehiculo?: string
  modeloVehiculo?: string
  ciudadCotizacion?: string
  idMarca?: number
  idTienda?: number
  utmTrafico?: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  utmTerm?: string
}

export interface NovalyPayload {
  nombres: string
  apellidos: string
  celular: string
  email: string
  tipo_documento: string
  numero_documento: string
  ciudad_origen: string
  marca: string
  modelo: string
  id_marca: number
  id_tienda: number
  form_name: string
  city: string
  utm: string
}

export interface NovalyLeadResult {
  success: boolean
  message: string
  raw?: unknown
}
