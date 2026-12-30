import { type ReclamoResponseDTO } from "@/modules/reclamo/application/dto/reclamo.dto"
import { ReclamoMapper } from "@/modules/reclamo/application/reclamo.mapper"
import { ReclamoNotFoundError } from "@/modules/reclamo/domain/reclamo.errors"
import { type IReclamoRepository } from "@/modules/reclamo/domain/reclamo.repository"
import {
  scopeAllows,
  type SedeScope,
} from "@/shared/domain/authorization/sede-scope"

export class GetReclamoByIdUseCase {
  constructor(private readonly repository: IReclamoRepository) {}

  async execute(
    id: string,
    scope: SedeScope | null = null
  ): Promise<ReclamoResponseDTO> {
    const item = await this.repository.findById(id)
    if (!item || !scopeAllows(scope, item.sedeId)) {
      throw new ReclamoNotFoundError(id)
    }
    return ReclamoMapper.toDTO(item)
  }
}
