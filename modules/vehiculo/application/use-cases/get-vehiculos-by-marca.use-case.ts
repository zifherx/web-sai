import { type VehiculoResponseDTO } from "@/modules/vehiculo/application/dto/vehiculo.dto"
import { VehiculoMapper } from "@/modules/vehiculo/application/vehiculo.mapper"
import { type IVehiculoRepository } from "@/modules/vehiculo/domain/vehiculo.repository"

export class GetVehiculosByMarcaUseCase {
  constructor(private readonly repository: IVehiculoRepository) {}

  async execute(marcaId: string): Promise<VehiculoResponseDTO[]> {
    const items = await this.repository.findByMarca(marcaId)
    return VehiculoMapper.toDTOList(items)
  }
}
