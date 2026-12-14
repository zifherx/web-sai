import { type SedeResponseDTO } from "@/modules/sede/application/dtos/sede.dto"
import { SedeMapper } from "@/modules/sede/application/sede.mapper"
import { SedeNotFoundError } from "@/modules/sede/domain/sede.errors"
import { type ISedeRepository } from "@/modules/sede/domain/sede.repository"

export class GetSedeByIdUseCase {
  constructor(private readonly repository: ISedeRepository) {}

  async execute(id: string): Promise<SedeResponseDTO> {
    const item = await this.repository.findById(id)
    if (!item) throw new SedeNotFoundError(id)
    return SedeMapper.toDTO(item)
  }
}
