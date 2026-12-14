import { type VehiculoResponseDTO } from "@/modules/vehiculo/application/dto/vehiculo.dto"
import { VehiculoMapper } from "@/modules/vehiculo/application/vehiculo.mapper"
import { VehiculoNotFoundError } from "@/modules/vehiculo/domain/vehiculo.errors"
import { type IVehiculoRepository } from "@/modules/vehiculo/domain/vehiculo.repository"

export class GetVehiculoByIdUseCase {
  constructor(private readonly repository: IVehiculoRepository) {}

  async execute(id: string): Promise<VehiculoResponseDTO> {
    const item = await this.repository.findById(id)
    if (!item) throw new VehiculoNotFoundError(id)
    return VehiculoMapper.toDTO(item)
  }
}
