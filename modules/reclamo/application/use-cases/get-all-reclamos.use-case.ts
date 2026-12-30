import {
  type ReclamoFiltersDTO,
  type ReclamoResponseDTO,
} from "@/modules/reclamo/application/dto/reclamo.dto"
import { ReclamoMapper } from "@/modules/reclamo/application/reclamo.mapper"
import {
  type IReclamoRepository,
  type ReclamoFilters,
} from "@/modules/reclamo/domain/reclamo.repository"
import {
  resolveSedeFilter,
  type SedeScope,
} from "@/shared/domain/authorization/sede-scope"

export class GetAllReclamosUseCase {
  constructor(private readonly repository: IReclamoRepository) {}

  async execute(
    filtersDTO: ReclamoFiltersDTO = {},
    scope: SedeScope | null = null
  ): Promise<ReclamoResponseDTO[]> {
    const filters: ReclamoFilters = {
      tipoSolicitud: filtersDTO.tipoSolicitud,
      sedeCodexHR: filtersDTO.sedeCodexHR,
      sedeIds: resolveSedeFilter(scope, filtersDTO.sedeId),
      fecha: filtersDTO.fecha,
    }
    if (filters.sedeIds?.length === 0) return []
    const items = await this.repository.findAll(filters)
    return ReclamoMapper.toDTOList(items)
  }
}
