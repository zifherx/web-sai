import {
  type SystemEmailByAreaResponseDTO,
  type SystemEmailResponseDTO,
} from "@/modules/system-email/application/dto/system-email.dto"
import { type SystemEmailEntity } from "@/modules/system-email/domain/system-email.entity"

export class SystemEmailMapper {
  static toDTO(entity: SystemEmailEntity): SystemEmailResponseDTO {
    return {
      id: entity.id,
      area: entity.area,
      email: entity.email,
      isActive: entity.isActive,
      createdBy: entity.createdBy,
      createdAt: entity.createdAt?.toISOString(),
      updatedAt: entity.updatedAt?.toISOString(),
    }
  }

  static toDTOList(entities: SystemEmailEntity[]): SystemEmailResponseDTO[] {
    return entities.map(SystemEmailMapper.toDTO)
  }

  static toAreaDTO(entity: SystemEmailEntity): SystemEmailByAreaResponseDTO {
    return {
      area: entity.area,
      email: entity.email,
    }
  }
}
