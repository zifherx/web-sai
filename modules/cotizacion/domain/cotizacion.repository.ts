import { type CotizacionEntity } from "@/modules/cotizacion/domain/cotizacion.entity"

export interface CotizacionFilters {
  from?: string
  to?: string
  sedeId?: string
  intencionCompra?: string
  utmSource?: string
  utmCampaign?: string
}

export interface ICreateCotizacionData {
  clienteId: string
  vehiculoId: string
  sedeId: string
  ciudad: string
  intencionCompra: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  utmTerm?: string
  urlCampana?: string
}

export interface ICotizacionRepository {
  findAll(filters?: CotizacionFilters): Promise<CotizacionEntity[]>
  findById(id: string): Promise<CotizacionEntity | null>
  create(data: ICreateCotizacionData): Promise<CotizacionEntity>
}
