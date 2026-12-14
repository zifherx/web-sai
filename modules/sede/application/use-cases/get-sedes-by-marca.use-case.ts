import type { IMarcaRepository } from "@/modules/marca/domain/marca.repository"
import type { SedeResponseDTO } from "@/modules/sede/application/dtos/sede.dto"
import { SedeMapper } from "@/modules/sede/application/sede.mapper"
import { SedeEntity } from "@/modules/sede/domain/sede.entity"
import type { ISedeRepository } from "@/modules/sede/domain/sede.repository"

export class GetSedesByMarcaUseCase {
  constructor(
    private readonly sedeRepository: ISedeRepository,
    private readonly marcaRepository: IMarcaRepository
  ) {}

  async execute(marcaNombre: string): Promise<SedeResponseDTO[]> {
    const slug = SedeEntity.generateSlug(marcaNombre)
    const marca = await this.marcaRepository.findBySlug(slug)

    if (!marca) return []

    const items = await this.sedeRepository.findByMarcaVentas(marca.id)
    return SedeMapper.toDTOList(items)
  }
}
