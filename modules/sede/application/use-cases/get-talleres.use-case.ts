import type { SedeResponseDTO } from "@/modules/sede/application/dtos/sede.dto"
import { SedeMapper } from "@/modules/sede/application/sede.mapper"
import type { ISedeRepository } from "@/modules/sede/domain/sede.repository"

export class GetTalleresUseCase {
  constructor(private readonly repository: ISedeRepository) {}

  async execute(): Promise<SedeResponseDTO[]> {
    const items = await this.repository.findTalleres()
    return SedeMapper.toDTOList(items)
  }
}
