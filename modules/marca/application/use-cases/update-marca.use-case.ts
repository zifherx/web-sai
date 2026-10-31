import {
  type MarcaResponseDTO,
  type UpdateMarcaDTO,
} from "@/modules/marca/application/dtos/marca.dto"
import { MarcaMapper } from "@/modules/marca/application/marca.mapper"
import { MarcaNotFoundError } from "@/modules/marca/domain/marca.errors"
import { type IMarcaRepository } from "@/modules/marca/domain/marca.repository"

export class UpdateMarcaUseCase {
  constructor(private readonly repository: IMarcaRepository) {}

  async execute(id: string, dto: UpdateMarcaDTO): Promise<MarcaResponseDTO> {
    const updated = await this.repository.update(id, dto)
    if (!updated) throw new MarcaNotFoundError(id)
    return MarcaMapper.toDTO(updated)
  }
}
