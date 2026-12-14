import { type CarroceriaResponseDTO } from "@/modules/carroceria/application/dto/carroceria.dto"
import { type MarcaResponseDTO } from "@/modules/marca/application/dtos/marca.dto"
import { type MediaFileResponseDto } from "@/modules/media/application/dtos/media.dto"
import {
  type EntityType,
  type FieldName,
} from "@/modules/media/domain/entities/media-file.entity"
import { type PortadaResponseDTO } from "@/modules/portada/application/dto/portada.dto"
import {
  type CoordenadasResponseDTO,
  type HorarioResponseDTO,
  type SedeResponseDTO,
} from "@/modules/sede/application/dtos/sede.dto"
import { type MarcaRef } from "@/modules/sede/domain/sede.entity"
import {
  type ColorResponseDTO,
  type FeatureResponseDTO,
  type GaleriaItemResponseDTO,
  type VehiculoResponseDTO,
} from "@/modules/vehiculo/application/dto/vehiculo.dto"

export interface APIResponse<T = unknown> {
  data: T
  message: string
  success: boolean
}

export interface PaginatedResponse<T> extends APIResponse<T[]> {
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export interface APIError {
  message: string
  code: string
  statusCode: number
}

export type PortadaType = PortadaResponseDTO
export type MarcaType = MarcaResponseDTO
export type CarroceriaType = CarroceriaResponseDTO
export type ICoordenadasMapa = CoordenadasResponseDTO
export type IHorarioSede = HorarioResponseDTO
export type SedeType = SedeResponseDTO
export type IColor = ColorResponseDTO
export type IFeature = FeatureResponseDTO
export type IFeatures = VehiculoResponseDTO["features"]
export type IGaleriaItem = GaleriaItemResponseDTO
export type VehiculoType = VehiculoResponseDTO

export interface IVehiculoFilters {
  marcaId?: string
  carroceriaId?: string
  isActive?: boolean
  isNuevo?: boolean
  isGLP?: boolean
  isLiquidacion?: boolean
  isEntrega48H?: boolean
  precioMin?: number
  precioMax?: number
  slug?: string
}

export interface ISedeFilters {
  ciudad?: string
  isActive?: boolean
  isTaller?: boolean
  marcaVentaId?: string
  marcaTallerId?: string
}

export interface ICarroceriaFilters {
  isActive?: boolean
}

export type IMarcaRef = MarcaRef

export interface ReclamoType {
  // Consumidor
  tipoDocumento: string
  numeroDocumento: string
  nombres: string
  apellidos: string
  email?: string
  celular?: string
  departamento?: string
  provincia?: string
  distrito?: string
  direccion?: string
  // Bien
  tipoBien: string
  vin?: string
  placa?: string
  sedeCodexHR: string
  sedeCompra?: string
  sedeDireccion?: string
  moneda?: string
  importeBien?: number
  descripcionBien: string
  // Reclamo
  tipoSolicitud: string
  detalleSolicitud: string
  pedidoSolicitud: string
  isConforme: boolean
}

export interface ReclamoResponseType {
  id: string
  numeroReclamo: string
  fecha: string
  hora: string
  createdAt?: string
}

export type MediaEntityType = EntityType
export type MediaFieldName = FieldName
export type MediaFileType = MediaFileResponseDto

export interface IMediaFilters {
  entityType?: MediaEntityType
  entityId?: string
  search?: string
  limit?: number
  offset?: number
}
