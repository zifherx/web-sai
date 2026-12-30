import { CotizacionMapper } from "@/modules/cotizacion/application/cotizacion.mapper"
import { type CotizacionResponseDTO } from "@/modules/cotizacion/application/dto/cotizacion.dto"
import { CotizacionNotFoundError } from "@/modules/cotizacion/domain/cotizacion.errors"
import { type ICotizacionRepository } from "@/modules/cotizacion/domain/cotizacion.repository"
import {
  scopeAllows,
  type SedeScope,
} from "@/shared/domain/authorization/sede-scope"

export class GetCotizacionByIdUseCase {
  constructor(private readonly repository: ICotizacionRepository) {}

  async execute(
    id: string,
    scope: SedeScope | null = null
  ): Promise<CotizacionResponseDTO> {
    const item = await this.repository.findById(id)
    if (!item || !scopeAllows(scope, item.sedeId)) {
      throw new CotizacionNotFoundError(id)
    }
    return CotizacionMapper.toDTO(item)
  }
}
