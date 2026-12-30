import { CotizacionMapper } from "@/modules/cotizacion/application/cotizacion.mapper"
import {
  type CotizacionFiltersDTO,
  type CotizacionResponseDTO,
} from "@/modules/cotizacion/application/dto/cotizacion.dto"
import {
  type CotizacionFilters,
  type ICotizacionRepository,
} from "@/modules/cotizacion/domain/cotizacion.repository"
import {
  resolveSedeFilter,
  type SedeScope,
} from "@/shared/domain/authorization/sede-scope"

export class GetAllCotizacionesUseCase {
  constructor(private readonly repository: ICotizacionRepository) {}

  async execute(
    filtersDTO: CotizacionFiltersDTO = {},
    scope: SedeScope | null = null
  ): Promise<CotizacionResponseDTO[]> {
    const filters: CotizacionFilters = {
      from: filtersDTO.from,
      to: filtersDTO.to,
      sedeIds: resolveSedeFilter(scope, filtersDTO.sedeId),
      intencionCompra: filtersDTO.intencionCompra,
    }
    if (filters.sedeIds?.length === 0) return []
    const items = await this.repository.findAll(filters)
    return CotizacionMapper.toDTOList(items)
  }
}
