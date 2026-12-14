import { type BitacoraResponseItemDTO } from "@/modules/bitacora/application/dto/bitacora.dto"
import { type BitacoraEntity } from "@/modules/bitacora/domain/bitacora.entity"

export class BitacoraMapper {
  static toDTO(entity: BitacoraEntity): BitacoraResponseItemDTO {
    return {
      id: entity.id,
      request: entity.request,
      response: entity.response,
      method: entity.method,
      url: entity.url,
      isSuccess: entity.isSuccess(),
      createdAt: entity.createdAt?.toISOString(),
    }
  }

  static toDTOList(entities: BitacoraEntity[]): BitacoraResponseItemDTO[] {
    return entities.map(BitacoraMapper.toDTO)
  }
}
