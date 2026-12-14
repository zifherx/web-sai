import {
  type CreatePortadaDTO,
  type PortadaResponseDTO,
} from "@/modules/portada/application/dto/portada.dto"
import { PortadaMapper } from "@/modules/portada/application/portada.mapper"
import { PortadaEntity } from "@/modules/portada/domain/portada.entity"
import { PortadaAlreadyExistsError } from "@/modules/portada/domain/portada.errors"
import { type IPortadaRepository } from "@/modules/portada/domain/portada.repository"

export class CreatePortadaUseCase {
  constructor(private readonly repository: IPortadaRepository) {}

  async execute(
    dto: CreatePortadaDTO,
    userId: string
  ): Promise<PortadaResponseDTO> {
    const slug = dto.slug ?? PortadaEntity.generateSlug(dto.name)

    const existing = await this.repository.findBySlug(slug)
    if (existing) throw new PortadaAlreadyExistsError(slug)

    const created = await this.repository.create({
      name: dto.name,
      slug,
      imageUrl: dto.imageUrl,
      isActive: dto.isActive,
      createdBy: userId,
    })

    return PortadaMapper.toDTO(created)
  }
}
