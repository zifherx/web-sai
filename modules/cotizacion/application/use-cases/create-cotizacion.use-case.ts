import { CotizacionMapper } from "@/modules/cotizacion/application/cotizacion.mapper"
import {
  type CotizacionResponseDTO,
  type CreateCotizacionDTO,
} from "@/modules/cotizacion/application/dto/cotizacion.dto"
import { type ICotizacionRepository } from "@/modules/cotizacion/domain/cotizacion.repository"
import { type IClienteUpsertPort } from "@/shared/domain/ports/cliente-upsert.repository"

export class CreateCotizacionUseCase {
  constructor(
    private readonly cotizacionRepository: ICotizacionRepository,
    private readonly clienteRepository: IClienteUpsertPort
  ) {}

  async execute(dto: CreateCotizacionDTO): Promise<CotizacionResponseDTO> {
    // 1. Upsert del cliente
    const { cliente } = await this.clienteRepository.upsert({
      name: dto.nombres,
      tipoDocumento: dto.tipoDocumento,
      numeroDocumento: dto.numeroDocumento,
      celular: dto.celular,
      email: dto.email,
      usoDatosPersonales: dto.usoDatosPersonales,
      aceptaPromociones: dto.aceptaPromociones,
    })

    // 2. Persistir la cotización
    const created = await this.cotizacionRepository.create({
      clienteId: cliente.id,
      vehiculoId: dto.vehiculoId,
      sedeId: dto.sedeId,
      ciudad: dto.ciudad,
      intencionCompra: dto.intencionCompra,
      utmSource: dto.utmSource,
      utmMedium: dto.utmMedium,
      utmCampaign: dto.utmCampaign,
      utmTerm: dto.utmTerm,
      utmContent: dto.utmContent,
      urlCampana: dto.urlCampana,
    })

    return CotizacionMapper.toDTO(created)
  }
}
