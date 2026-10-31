import { type PortadaResponseDTO } from "@/modules/portada/application/dto/portada.dto"
import { PortadaMapper } from "@/modules/portada/application/portada.mapper"
import { PortadaNotFoundError } from "@/modules/portada/domain/portada.errors"
import { type IPortadaRepository } from "@/modules/portada/domain/portada.repository"

export class DeletePortadaUseCase {
  constructor(private readonly repository: IPortadaRepository) {}

  async execute(id: string): Promise<PortadaResponseDTO> {
    const deleted = await this.repository.delete(id)
    if (!deleted) throw new PortadaNotFoundError(id)
    return PortadaMapper.toDTO(deleted)
  }
}
