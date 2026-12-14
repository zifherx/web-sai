import { type LeadCorporativoResponseDTO } from "@/modules/lead-corporativo/application/dto/lead-corporativo.dto"
import { type LeadCorporativoEntity } from "@/modules/lead-corporativo/domain/lead-corporativo.entity"

export class LeadCorporativoMapper {
  static toDTO(e: LeadCorporativoEntity): LeadCorporativoResponseDTO {
    return {
      id: e.id,
      nombres: e.nombres,
      apellidos: e.apellidos,
      dni: e.dni,
      correoElectronico: e.correoElectronico,
      celular: e.celular,
      razonSocial: e.razonSocial,
      ruc: e.ruc,
      marcaId: e.marcaId,
      marcaText: e.marcaText,
      ciudad: e.ciudad,
      intencionCompra: e.intencionCompra,
      sector: e.sector,
      createdAt: e.createdAt?.toISOString(),
      updatedAt: e.updatedAt?.toISOString(),
    }
  }
  static toDTOList(
    entities: LeadCorporativoEntity[]
  ): LeadCorporativoResponseDTO[] {
    return entities.map(LeadCorporativoMapper.toDTO)
  }
}
