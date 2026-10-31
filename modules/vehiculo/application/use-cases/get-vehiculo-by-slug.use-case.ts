import { type VehiculoResponseDTO } from "@/modules/vehiculo/application/dto/vehiculo.dto"
import { VehiculoMapper } from "@/modules/vehiculo/application/vehiculo.mapper"
import { VehiculoNotFoundError } from "@/modules/vehiculo/domain/vehiculo.errors"
import { type IVehiculoRepository } from "@/modules/vehiculo/domain/vehiculo.repository"

export class GetVehiculoBySlugUseCase {
  constructor(private readonly repository: IVehiculoRepository) {}

  async execute(slug: string): Promise<VehiculoResponseDTO> {
    const item = await this.repository.findBySlug(slug)
    if (!item) throw new VehiculoNotFoundError(slug)
    return VehiculoMapper.toDTO(item)
  }
}
