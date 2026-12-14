import { type MarcaResponseDTO } from "@/modules/marca/application/dtos/marca.dto"
import { MarcaMapper } from "@/modules/marca/application/marca.mapper"
import { MarcaNotFoundError } from "@/modules/marca/domain/marca.errors"
import { type IMarcaRepository } from "@/modules/marca/domain/marca.repository"

export class DeleteMarcaUseCase {
  constructor(private readonly repository: IMarcaRepository) {}

  async execute(id: string): Promise<MarcaResponseDTO> {
    const deleted = await this.repository.delete(id)
    if (!deleted) throw new MarcaNotFoundError(id)
    return MarcaMapper.toDTO(deleted)
  }
}
