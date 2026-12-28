import { type SystemEmailByAreaResponseDTO } from "@/modules/system-email/application/dto/system-email.dto"
import { SystemEmailMapper } from "@/modules/system-email/application/system-email.mapper"
import { type SystemEmailArea } from "@/modules/system-email/domain/system-email.entity"
import { SystemEmailNotFoundError } from "@/modules/system-email/domain/system-email.errors"
import { type ISystemEmailRepository } from "@/modules/system-email/domain/system-email.repository"

export class GetSystemEmailByAreaUseCase {
  constructor(private readonly repository: ISystemEmailRepository) {}

  async execute(
    area: SystemEmailArea | string
  ): Promise<SystemEmailByAreaResponseDTO> {
    const item = await this.repository.findByArea(area)
    if (!item) throw new SystemEmailNotFoundError(area)
    return SystemEmailMapper.toAreaDTO(item)
  }
}
