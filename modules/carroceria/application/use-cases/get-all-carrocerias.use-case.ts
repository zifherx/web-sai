import { CarroceriaMapper } from "@/modules/carroceria/application/carroceria.mapper"
import { type CarroceriaResponseDTO } from "@/modules/carroceria/application/dto/carroceria.dto"
import type { ICarroceriaRepository } from "@/modules/carroceria/domain/carroceria.repository"

export class GetAllCarroceriasUseCase {
  constructor(private readonly repository: ICarroceriaRepository) {}

  async execute(
    filter?: Record<string, unknown>
  ): Promise<CarroceriaResponseDTO[]> {
    const items = await this.repository.findAll(filter)
    return CarroceriaMapper.toDTOList(items)
  }
}
