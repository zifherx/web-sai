import { type PortadaResponseDTO } from "@/modules/portada/application/dto/portada.dto"
import { PortadaMapper } from "@/modules/portada/application/portada.mapper"
import { type IPortadaRepository } from "@/modules/portada/domain/portada.repository"

export class GetActivePortadasUseCase {
  constructor(private readonly repository: IPortadaRepository) {}

  async execute(): Promise<PortadaResponseDTO[]> {
    const items = await this.repository.findActive()
    return PortadaMapper.toDTOList(items)
  }
}
