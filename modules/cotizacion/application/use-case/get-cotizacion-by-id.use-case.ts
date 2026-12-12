import { CotizacionMapper } from "@/modules/cotizacion/application/cotizacion.mapper"
import { type CotizacionResponseDTO } from "@/modules/cotizacion/application/dto/cotizacion.dto"
import { CotizacionNotFoundError } from "@/modules/cotizacion/domain/cotizacion.errors"
import { type ICotizacionRepository } from "@/modules/cotizacion/domain/cotizacion.repository"

export class GetCotizacionByIdUseCase {
  constructor(private readonly repository: ICotizacionRepository) {}

  async execute(id: string): Promise<CotizacionResponseDTO> {
    const item = await this.repository.findById(id)
    if (!item) throw new CotizacionNotFoundError(id)
    return CotizacionMapper.toDTO(item)
  }
}
