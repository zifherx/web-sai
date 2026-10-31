import { CarroceriaMapper } from "@/modules/carroceria/application/carroceria.mapper"
import type {
  CarroceriaResponseDTO,
  UpdateCarroceriaDTO,
} from "@/modules/carroceria/application/dto/carroceria.dto"
import { CarroceriaNotFoundError } from "@/modules/carroceria/domain/carroceria.errors"
import type { ICarroceriaRepository } from "@/modules/carroceria/domain/carroceria.repository"

export class UpdateCarroceriaUseCase {
  constructor(private readonly repository: ICarroceriaRepository) {}

  async execute(
    id: string,
    dto: UpdateCarroceriaDTO
  ): Promise<CarroceriaResponseDTO> {
    const updated = await this.repository.update(id, dto)
    if (!updated) throw new CarroceriaNotFoundError(id)
    return CarroceriaMapper.toDTO(updated)
  }
}
