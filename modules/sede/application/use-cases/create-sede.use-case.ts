import type {
  CreateSedeDTO,
  SedeResponseDTO,
} from "@/modules/sede/application/dto/sede.dto"
import { SedeMapper } from "@/modules/sede/application/sede.mapper"
import { SedeAlreadyExistsError } from "@/modules/sede/domain/sede.errors"
import {
  type ISedeRepository,
  SEDE_PUBLIC_PATHS,
} from "@/modules/sede/domain/sede.repository"
import type { IContentCache } from "@/shared/domain/ports/content-cache.port"
import type { IMediaLink } from "@/shared/domain/ports/media-link.port"

export class CreateSedeUseCase {
  constructor(
    private readonly repository: ISedeRepository,
    private readonly media: IMediaLink,
    private readonly cache: IContentCache
  ) {}

  async execute(dto: CreateSedeDTO, userId: string): Promise<SedeResponseDTO> {
    const existing = await this.repository.findBySlug(dto.slug)
    if (existing) throw new SedeAlreadyExistsError(dto.slug)

    const created = await this.repository.create({
      name: dto.name,
      slug: dto.slug,
      idTiendaNovaly: dto.idTiendaNovaly,
      codexHR: dto.codexHR,
      imageUrl: dto.imageUrl,
      ciudad: dto.ciudad,
      address: dto.address,
      scheduleRegular: dto.scheduleRegular ?? "",
      scheduleExtended: dto.scheduleExtended ?? "",
      horarioVentas: dto.horarioVentas,
      horarioTaller: dto.horarioTaller,
      linkHowArrived: dto.linkHowArrived,
      marcasDisponiblesVentas: dto.marcasDisponiblesVentas,
      marcasDisponiblesTaller: dto.marcasDisponiblesTaller,
      coordenadasMapa: dto.coordenadasMapa,
      celularCitas: dto.celularCitas,
      correoCitas: dto.correoCitas,
      isTaller: dto.isTaller,
      isActive: dto.isActive,
      createdBy: userId,
    })

    await this.media.syncField(
      { entityType: "sede", entityId: created.id, fieldName: "imageUrl" },
      null,
      created.imageUrl
    )
    this.cache.invalidatePaths(SEDE_PUBLIC_PATHS)

    return SedeMapper.toDTO(created)
  }
}
