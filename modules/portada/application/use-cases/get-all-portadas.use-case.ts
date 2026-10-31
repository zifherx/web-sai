import { type PortadaResponseDTO } from "@/modules/portada/application/dto/portada.dto"
import { PortadaMapper } from "@/modules/portada/application/portada.mapper"
import { type IPortadaRepository } from "@/modules/portada/domain/portada.repository"

export class GetAllPortadasUseCase {
  constructor(private readonly repository: IPortadaRepository) {}

  async execute(
    filter?: Record<string, unknown>
  ): Promise<PortadaResponseDTO[]> {
    const items = await this.repository.findAll(filter)
    return PortadaMapper.toDTOList(items)
  }
}
