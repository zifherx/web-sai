import { CitaMapper } from "@/modules/cita/application/cita.mapper"
import { type CitaResponseDTO } from "@/modules/cita/application/dto/cita.dto"
import { CitaNotFoundError } from "@/modules/cita/domain/cita.errors"
import { type ICitaRepository } from "@/modules/cita/domain/cita.repository"
import {
  scopeAllows,
  type SedeScope,
} from "@/shared/domain/authorization/sede-scope"

export class GetCitaByIdUseCase {
  constructor(private readonly repository: ICitaRepository) {}

  async execute(
    id: string,
    scope: SedeScope | null = null
  ): Promise<CitaResponseDTO> {
    const item = await this.repository.findById(id)
    if (!item || !scopeAllows(scope, item.sedeId)) {
      throw new CitaNotFoundError(id)
    }
    return CitaMapper.toDTO(item)
  }
}
