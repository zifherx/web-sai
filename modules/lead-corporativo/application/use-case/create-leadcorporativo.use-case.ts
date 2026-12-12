import {
  type CreateLeadCorporativoDTO,
  type LeadCorporativoResponseDTO,
} from "@/modules/lead-corporativo/application/dto/lead-corporativo.dto"
import { LeadCorporativoMapper } from "@/modules/lead-corporativo/application/lead-corporativo.mapper"
import { type ILeadCorporativoRepository } from "@/modules/lead-corporativo/domain/lead-corporativo.repository"

export class CreateLeadCorporativoUseCase {
  constructor(private readonly repository: ILeadCorporativoRepository) {}

  async execute(
    dto: CreateLeadCorporativoDTO
  ): Promise<LeadCorporativoResponseDTO> {
    const created = await this.repository.create({
      nombres: dto.nombres,
      apellidos: dto.apellidos ?? "",
      dni: dto.dni ?? "",
      correoElectronico: dto.correoElectronico,
      celular: dto.celular,
      razonSocial: dto.razonSocial ?? "",
      ruc: dto.ruc ?? "",
      marcaId: dto.marcaId ?? "",
      marcaText: dto.marcaText ?? "",
      ciudad: dto.ciudad ?? "",
      intencionCompra: dto.intencionCompra ?? "",
      sector: dto.sector ?? "",
    })

    return LeadCorporativoMapper.toDTO(created)
  }
}
