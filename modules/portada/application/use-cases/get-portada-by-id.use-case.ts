import { type PortadaResponseDTO } from "@/modules/portada/application/dto/portada.dto"
import { PortadaMapper } from "@/modules/portada/application/portada.mapper"
import { PortadaNotFoundError } from "@/modules/portada/domain/portada.errors"
import { type IPortadaRepository } from "@/modules/portada/domain/portada.repository"

export class GetPortadaByIdUseCase {
  constructor(private readonly repository: IPortadaRepository) {}

  async execute(id: string): Promise<PortadaResponseDTO> {
    const item = await this.repository.findById(id)
    if (!item) throw new PortadaNotFoundError(id)
    return PortadaMapper.toDTO(item)
  }
}
