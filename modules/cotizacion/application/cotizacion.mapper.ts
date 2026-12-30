import { type CotizacionResponseDTO } from "@/modules/cotizacion/application/dto/cotizacion.dto"
import { type CotizacionEntity } from "@/modules/cotizacion/domain/cotizacion.entity"

export class CotizacionMapper {
  static toDTO(entity: CotizacionEntity): CotizacionResponseDTO {
    return {
      id: entity.id,
      clienteId: entity.clienteId,
      vehiculoId: entity.vehiculoId,
      sedeId: entity.sedeId,
      ciudad: entity.ciudad,
      intencionCompra: entity.intencionCompra,
      utmSource: entity.utmSource || undefined,
      utmMedium: entity.utmMedium || undefined,
      utmCampaign: entity.utmCampaign || undefined,
      utmTerm: entity.utmTerm || undefined,
      utmContent: entity.utmContent || undefined,
      urlCampana: entity.urlCampana || undefined,
      cliente: entity.cliente,
      vehiculo: entity.vehiculo,
      sede: entity.sede,
      createdAt: entity.createdAt?.toISOString(),
      updatedAt: entity.updatedAt?.toISOString(),
    }
  }

  static toDTOList(entities: CotizacionEntity[]): CotizacionResponseDTO[] {
    return entities.map(CotizacionMapper.toDTO)
  }
}
