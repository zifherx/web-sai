import type { SedeResponseDTO } from "@/modules/sede/application/dto/sede.dto"
import { SedeMapper } from "@/modules/sede/application/sede.mapper"
import {
  SedeEnUsoError,
  SedeNotFoundError,
} from "@/modules/sede/domain/sede.errors"
import {
  type ISedeReferencesPort,
  type ISedeRepository,
  SEDE_PUBLIC_PATHS,
  type SedeReferencias,
} from "@/modules/sede/domain/sede.repository"
import type { IContentCache } from "@/shared/domain/ports/content-cache.port"
import type { IMediaLink } from "@/shared/domain/ports/media-link.port"

const ETIQUETAS: Record<keyof SedeReferencias, string> = {
  citas: "citas",
  cotizaciones: "cotizaciones",
  reclamos: "reclamos",
  usuarios: "usuarios asignados",
}

/**
 * Eliminación física solo si nadie la referencia: las citas, cotizaciones,
 * reclamos y usuarios guardan su id y quedarían huérfanos. En ese caso se
 * responde 409 y la UI ofrece desactivarla.
 */
export class DeleteSedeUseCase {
  constructor(
    private readonly repository: ISedeRepository,
    private readonly references: ISedeReferencesPort,
    private readonly media: IMediaLink,
    private readonly cache: IContentCache
  ) {}

  async execute(id: string): Promise<SedeResponseDTO> {
    const sede = await this.repository.findById(id)
    if (!sede) throw new SedeNotFoundError(id)

    const refs = await this.references.count(id)
    const detalle = (Object.keys(refs) as (keyof SedeReferencias)[])
      .filter((k) => refs[k] > 0)
      .map((k) => `${refs[k]} ${ETIQUETAS[k]}`)
    if (detalle.length > 0) throw new SedeEnUsoError(detalle.join(", "))

    const deleted = await this.repository.delete(id)
    if (!deleted) throw new SedeNotFoundError(id)

    await this.media.releaseEntity("sede", id)
    this.cache.invalidatePaths(SEDE_PUBLIC_PATHS)
    return SedeMapper.toDTO(deleted)
  }
}
