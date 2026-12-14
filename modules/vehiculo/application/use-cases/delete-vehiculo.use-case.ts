import { type VehiculoResponseDTO } from "@/modules/vehiculo/application/dto/vehiculo.dto"
import { VehiculoMapper } from "@/modules/vehiculo/application/vehiculo.mapper"
import { VehiculoNotFoundError } from "@/modules/vehiculo/domain/vehiculo.errors"
import { type IVehiculoRepository } from "@/modules/vehiculo/domain/vehiculo.repository"

export class DeleteVehiculoUseCase {
  constructor(private readonly repository: IVehiculoRepository) {}

  async execute(id: string): Promise<VehiculoResponseDTO> {
    const deleted = await this.repository.delete(id)
    if (!deleted) throw new VehiculoNotFoundError(id)
    return VehiculoMapper.toDTO(deleted)
  }
}
