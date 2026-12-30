import { type CarroceriaResponseDTO } from "@/modules/carroceria/application/dto/carroceria.dto"
import { type MarcaResponseDTO } from "@/modules/marca/application/dto/marca.dto"
import {
  type MediaFileResponseDto,
  type PaginatedMediaResponseDto,
} from "@/modules/media/application/dto/media.dto"
import type { SyncMediaLibraryResult } from "@/modules/media/application/use-cases/sync-media-library.use-case"
import {
  type EntityType,
  type FieldName,
} from "@/modules/media/domain/media-file.entity"
import { type PortadaResponseDTO } from "@/modules/portada/application/dto/portada.dto"
import type { SedePayloadDTO } from "@/modules/sede/application/dto/sede.dto"
import {
  type CoordenadasResponseDTO,
  type HorarioResponseDTO,
  type SedeResponseDTO,
} from "@/modules/sede/application/dto/sede.dto"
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
/** Cuerpo de creación/edición de una sede (marcas como ids). */
export type SedePayload = SedePayloadDTO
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
  sedeId: string | null
  numeroReclamo: string
  fecha: string
  hora: string
  createdAt?: string
}

export type MediaEntityType = EntityType
export type MediaFieldName = FieldName
export type MediaFileType = MediaFileResponseDto

export type PaginatedMediaType = PaginatedMediaResponseDto
export type MediaSyncResultType = SyncMediaLibraryResult

export interface IMediaFilters {
  entityType?: MediaEntityType
  /** `false` = solo sin asignar · `true` = solo en uso. */
  assigned?: boolean
  entityId?: string
  search?: string
  limit?: number
  offset?: number
}
