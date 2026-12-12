import { type MarcaResponseDTO } from "@/modules/marca/application/dtos/marca.dto"
import { MarcaMapper } from "@/modules/marca/application/marca.mapper"
import { type IMarcaRepository } from "@/modules/marca/domain/marca.repository"

export class GetActiveMarcasUseCase {
  constructor(private readonly repository: IMarcaRepository) {}

  async execute(): Promise<MarcaResponseDTO[]> {
    const items = await this.repository.findActive()
    return MarcaMapper.toDTOList(items)
  }
}
