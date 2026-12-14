import { CarroceriaMapper } from "@/modules/carroceria/application/carroceria.mapper"
import { type CarroceriaResponseDTO } from "@/modules/carroceria/application/dto/carroceria.dto"
import { type ICarroceriaRepository } from "@/modules/carroceria/domain/carroceria.repository"

export class GetActiveCarroceriasUseCase {
  constructor(private readonly repository: ICarroceriaRepository) {}

  async execute(): Promise<CarroceriaResponseDTO[]> {
    const items = await this.repository.findActive()
    return CarroceriaMapper.toDTOList(items)
  }
}
