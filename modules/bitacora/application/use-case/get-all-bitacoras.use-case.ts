import { BitacoraMapper } from "@/modules/bitacora/application/bitacora.mapper"
import {
  type BitacoraFiltersDTO,
  type BitacoraResponseItemDTO,
} from "@/modules/bitacora/application/dto/bitacora.dto"
import {
  type BitacoraFilters,
  type IBitacoraRepository,
} from "@/modules/bitacora/domain/bitacora.repository"

export class GetAllBitacorasUseCase {
  constructor(private readonly repository: IBitacoraRepository) {}

  async execute(
    filtersDTO?: BitacoraFiltersDTO
  ): Promise<BitacoraResponseItemDTO[]> {
    const filters = this.toFilters(filtersDTO)
    const items = await this.repository.findAll(filters)
    return BitacoraMapper.toDTOList(items)
  }

  private toFilters(dto?: BitacoraFiltersDTO): BitacoraFilters | undefined {
    if (!dto || Object.values(dto).every((v) => v === undefined))
      return undefined
    return {
      from: dto.from,
      to: dto.to,
      responseCode: dto.responseCode,
    }
  }
}
