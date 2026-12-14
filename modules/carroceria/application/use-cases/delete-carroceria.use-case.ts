import { CarroceriaMapper } from "@/modules/carroceria/application/carroceria.mapper"
import type { CarroceriaResponseDTO } from "@/modules/carroceria/application/dto/carroceria.dto"
import { CarroceriaNotFoundError } from "@/modules/carroceria/domain/carroceria.errors"
import type { ICarroceriaRepository } from "@/modules/carroceria/domain/carroceria.repository"

export class DeleteCarroceriaUseCase {
  constructor(private readonly repository: ICarroceriaRepository) {}

  async execute(id: string): Promise<CarroceriaResponseDTO> {
    const deleted = await this.repository.delete(id)
    if (!deleted) throw new CarroceriaNotFoundError(id)
    return CarroceriaMapper.toDTO(deleted)
  }
}
