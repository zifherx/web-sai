import { CitaMapper } from "@/modules/cita/application/cita.mapper"
import {
  type CitaFiltersDTO,
  type CitaResponseDTO,
} from "@/modules/cita/application/dto/cita.dto"
import {
  type CitaFilters,
  type ICitaRepository,
} from "@/modules/cita/domain/cita.repository"
import {
  resolveSedeFilter,
  type SedeScope,
} from "@/shared/domain/authorization/sede-scope"

export class GetAllCitasUseCase {
  constructor(private readonly repository: ICitaRepository) {}

  async execute(
    filtersDTO: CitaFiltersDTO = {},
    scope: SedeScope | null = null
  ): Promise<CitaResponseDTO[]> {
    const filters: CitaFilters = {
      sedeIds: resolveSedeFilter(scope, filtersDTO.sedeId),
      tipoServicio: filtersDTO.tipoServicio,
      from: filtersDTO.from,
      to: filtersDTO.to,
    }
    if (filters.sedeIds?.length === 0) return []
    const items = await this.repository.findAll(filters)
    return CitaMapper.toDTOList(items)
  }
}
